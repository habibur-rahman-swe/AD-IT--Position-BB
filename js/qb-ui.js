const QB_PAGE = 20;
let qbTopic = "all";
let qbPage = 0;

function qbAll() {
  return window.SOIT_BANK && window.SOIT_BANK.mcq ? window.SOIT_BANK.mcq : [];
}

function qbFiltered() {
  const all = qbAll();
  if (qbTopic === "all") return all.map((q, i) => ({ q, i }));
  return all.map((q, i) => ({ q, i })).filter((x) => x.q.topic === qbTopic);
}

function qbTopics() {
  const set = new Set(qbAll().map((q) => q.topic));
  return ["all", ...[...set].sort()];
}

function optionLetter(i) {
  return String.fromCharCode(97 + i);
}

function shuffleMcq(item) {
  const pairs = item.opts.map((text, i) => ({
    body: String(text).replace(/^[A-D]\.\s*/, ""),
    correct: optionLetter(i) === item.answer
  }));
  for (let i = pairs.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pairs[i], pairs[j]] = [pairs[j], pairs[i]];
  }
  return {
    ...item,
    opts: pairs.map((p, i) => `${optionLetter(i).toUpperCase()}. ${p.body}`),
    answer: optionLetter(pairs.findIndex((p) => p.correct))
  };
}

function renderQbPage() {
  const rows = qbFiltered();
  const pages = Math.max(1, Math.ceil(rows.length / QB_PAGE));
  if (qbPage >= pages) qbPage = pages - 1;
  if (qbPage < 0) qbPage = 0;
  const slice = rows.slice(qbPage * QB_PAGE, qbPage * QB_PAGE + QB_PAGE);
  const root = document.getElementById("mcq-root");
  const meta = document.getElementById("qb-meta");
  const pager = document.getElementById("qb-pager");
  if (meta) {
    meta.textContent = `${window.SOIT_BANK.mcq.length} unique questions · showing ${slice.length} on page ${qbPage + 1}/${pages}` +
      (qbTopic !== "all" ? ` · topic ${qbTopic}` : "");
  }
  root.innerHTML = slice
    .map(({ q, i }) => {
      const id = `qb-mcq${i + 1}`;
      const item = typeof isDone === "function" && isDone(id) ? q : shuffleMcq(q);
      const opts = item.opts
        .map((text, j) => `<label data-opt="${optionLetter(j)}">${text}</label>`)
        .join("");
      return `<div class="mcq" data-id="${id}" data-answer="${item.answer}" data-level="${item.level}">
        <div class="d-flex justify-content-between gap-2">
          <strong>Q${i + 1}.</strong>
          <span><span class="chip">${item.level}</span> <span class="chip">${item.topic}</span></span>
        </div>
        <div class="mt-1">${item.q}</div>
        <div class="opts">${opts}</div>
        <div class="explain">${item.explain}</div>
      </div>`;
    })
    .join("");

  pager.innerHTML = "";
  const prev = document.createElement("button");
  prev.className = "btn btn-sm btn-outline-dark";
  prev.textContent = "Previous";
  prev.disabled = qbPage === 0;
  prev.onclick = () => {
    qbPage--;
    renderQbPage();
  };
  const next = document.createElement("button");
  next.className = "btn btn-sm btn-outline-dark";
  next.textContent = "Next";
  next.disabled = qbPage >= pages - 1;
  next.onclick = () => {
    qbPage++;
    renderQbPage();
  };
  const jump = document.createElement("span");
  jump.className = "small text-secondary mx-2";
  jump.textContent = `Page ${qbPage + 1} / ${pages}`;
  pager.append(prev, jump, next);

  if (typeof initProgress === "function") initProgress();
  else {
    bindTodos();
    bindMcq();
    bindWritten();
    updateBars();
  }
}

function renderTopicBar() {
  const bar = document.getElementById("qb-topics");
  bar.innerHTML = "";
  qbTopics().forEach((t) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-sm " + (t === qbTopic ? "btn-dark" : "btn-outline-dark");
    b.textContent = t === "all" ? "All topics" : t;
    b.onclick = () => {
      qbTopic = t;
      qbPage = 0;
      renderTopicBar();
      renderQbPage();
    };
    bar.appendChild(b);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const n = qbAll().length;
  const count = document.getElementById("qb-count");
  if (count) count.textContent = n + " questions";
  if (n !== 1000) {
    const warn = document.getElementById("qb-warn");
    if (warn) warn.textContent = "Generator produced " + n + " unique items (target 1000).";
  }
  renderTopicBar();
  renderQbPage();
});
