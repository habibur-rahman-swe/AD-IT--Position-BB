function optionLetter(i) {
  return String.fromCharCode(97 + i);
}

function ensureSectionRoot(sectionId, rootId) {
  const sec = document.getElementById(sectionId);
  if (!sec) return null;
  sec.querySelectorAll(".mcq, .written, .todo-item, .explain, .opts").forEach((el) => el.remove());
  sec.querySelectorAll("button[data-toggle-answer]").forEach((el) => el.remove());
  sec.querySelectorAll(".answer-box").forEach((el) => el.remove());
  let h2 = sec.querySelector("h2");
  if (!h2) {
    h2 = document.createElement("h2");
    h2.className = "h4 mb-3";
    sec.prepend(h2);
  }
  let root = sec.querySelector("#" + rootId);
  if (!root) {
    root = document.createElement("div");
    root.id = rootId;
    sec.appendChild(root);
  }
  [...sec.children].forEach((child) => {
    if (child !== h2 && child !== root && child.tagName !== "P") child.remove();
  });
  return { sec, h2, root };
}

function addFilters(sec, h2, kindLabel, count) {
  h2.innerHTML = `${kindLabel} <span class="chip">${count} questions</span>`;
  if (sec.querySelector("[data-filter]")) return;
  const p = document.createElement("p");
  p.className = "small text-secondary mb-3";
  p.innerHTML = `Easy, medium, and hard — do all of them for 80%+ coverage.
    <button class="btn btn-sm btn-outline-dark" type="button" data-filter="all">All</button>
    <button class="btn btn-sm btn-outline-dark" type="button" data-filter="easy">Easy</button>
    <button class="btn btn-sm btn-outline-dark" type="button" data-filter="medium">Medium</button>
    <button class="btn btn-sm btn-outline-dark" type="button" data-filter="hard">Hard</button>`;
  h2.after(p);
}

function withLetters(item) {
  return {
    ...item,
    opts: item.opts.map((text, i) => {
      const body = String(text).replace(/^[A-D]\.\s*/, "");
      return `${optionLetter(i).toUpperCase()}. ${body}`;
    })
  };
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

function renderBank(bank) {
  const mcqBits = ensureSectionRoot("mcq", "mcq-root");
  const wrBits = ensureSectionRoot("written", "written-root");
  if (!bank || !mcqBits || !wrBits) return;

  addFilters(mcqBits.sec, mcqBits.h2, "MCQ", bank.mcq.length);
  wrBits.h2.innerHTML = `Written questions <span class="chip">${bank.written.length} questions</span>`;

  mcqBits.root.innerHTML = bank.mcq
    .map((raw, i) => {
      const n = i + 1;
      const id = `${bank.prefix}-mcq${n}`;
      const item = typeof isDone === "function" && isDone(id) ? withLetters(raw) : shuffleMcq(raw);
      const level = item.level || "medium";
      const opts = item.opts
        .map((text, j) => `<label data-opt="${optionLetter(j)}">${text}</label>`)
        .join("");
      return `<div class="mcq" data-id="${id}" data-answer="${item.answer}" data-level="${level}">
        <div class="d-flex justify-content-between gap-2">
          <strong>${n}.</strong>
          <span class="chip">${level}</span>
        </div>
        <div class="mt-1">${item.q}</div>
        <div class="opts">${opts}</div>
        <div class="explain">${item.explain}</div>
      </div>`;
    })
    .join("");

  wrBits.root.innerHTML = bank.written
    .map((item, i) => {
      const n = i + 1;
      const id = `${bank.prefix}-w${n}`;
      const level = item.level || "medium";
      return `<div class="written" data-level="${level}">
        <div class="todo-item">
          <input type="checkbox" data-id="${id}" />
          <label><span class="chip">${level}</span> ${item.q}</label>
        </div>
        <button class="btn btn-sm btn-outline-dark mt-2" type="button" data-toggle-answer>Show answer outline</button>
        <div class="answer-box">${item.outline}</div>
      </div>`;
    })
    .join("");
}

function bindFilters() {
  document.querySelectorAll("[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const level = btn.dataset.filter;
      document.querySelectorAll("#mcq .mcq, #written .written").forEach((el) => {
        el.style.display = level === "all" || el.dataset.level === level ? "" : "none";
      });
    });
  });
}

if (window.SOIT_BANK) {
  renderBank(window.SOIT_BANK);
  bindFilters();
}
