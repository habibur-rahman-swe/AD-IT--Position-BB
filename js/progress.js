function flashSaved() {
  let el = document.getElementById("save-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "save-toast";
    el.className = "save-toast";
    el.textContent = "Saved on this device";
    document.body.appendChild(el);
  }
  el.classList.add("show");
  clearTimeout(flashSaved._t);
  flashSaved._t = setTimeout(() => el.classList.remove("show"), 900);
}

function updateBars() {
  document.querySelectorAll("[data-progress]").forEach((barWrap) => {
    const key = barWrap.dataset.progress;
    const forced = Number(barWrap.dataset.progressTotal || 0);
    const nodes = document.querySelectorAll(`[data-id^="${key}"]`);
    const storeDone = Object.keys(loadStore()).filter((k) => k.startsWith(key) && isDone(k)).length;
    const total = forced || nodes.length;
    const done = forced ? storeDone : [...nodes].filter((n) => isDone(n.dataset.id)).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const bar = barWrap.querySelector(".progress-bar");
    const label = barWrap.querySelector("[data-progress-label]");
    if (bar) {
      bar.style.width = pct + "%";
      bar.setAttribute("aria-valuenow", pct);
    }
    if (label) label.textContent = `${done}/${total} · ${pct}%`;
  });

  document.querySelectorAll("[data-subject-progress]").forEach((el) => {
    const prefix = el.dataset.subjectProgress;
    const store = loadStore();
    const done = Object.keys(store).filter((k) => k.startsWith(prefix) && isDone(k)).length;
    const known = Number(el.dataset.total || 0);
    const pct = known ? Math.round((done / known) * 100) : 0;
    el.textContent = known ? `${pct}%` : `${done} done`;
    const bar = el.parentElement.querySelector(".progress-bar");
    if (bar && known) bar.style.width = Math.min(pct, 100) + "%";
  });
}

function bindTodos(root = document) {
  root.querySelectorAll("input[data-id][type='checkbox']").forEach((box) => {
    box.checked = isDone(box.dataset.id);
    box.closest(".todo-item")?.classList.toggle("done", box.checked);
    if (box.dataset.bound === "1") return;
    box.dataset.bound = "1";
    box.addEventListener("change", () => {
      setDone(box.dataset.id, box.checked);
      box.closest(".todo-item")?.classList.toggle("done", box.checked);
      updateBars();
      flashSaved();
    });
  });
}

function applyMcqResult(card, pick) {
  const answer = card.dataset.answer;
  card.dataset.locked = "1";
  card.classList.add("answered");
  card.querySelectorAll("[data-opt]").forEach((el) => {
    el.classList.toggle("correct", el.dataset.opt === answer);
    el.classList.toggle("wrong", pick && el.dataset.opt === pick && pick !== answer);
  });
  card.querySelector(".explain")?.classList.add("show");
}

function bindMcq(root = document) {
  root.querySelectorAll(".mcq").forEach((card) => {
    const id = card.dataset.id;
    const entry = readEntry(id);
    if (entry.done) applyMcqResult(card, entry.pick);

    if (card.dataset.bound === "1") return;
    card.dataset.bound = "1";
    card.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (card.dataset.locked === "1") return;
        applyMcqResult(card, btn.dataset.opt);
        if (id) {
          setDone(id, true, { pick: btn.dataset.opt, type: "mcq" });
          updateBars();
          flashSaved();
        }
      });
    });
  });
}

function bindWritten(root = document) {
  root.querySelectorAll("[data-toggle-answer]").forEach((btn) => {
    if (btn.dataset.bound === "1") return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => {
      const box = btn.parentElement.querySelector(".answer-box");
      box.classList.toggle("show");
      btn.textContent = box.classList.contains("show") ? "Hide outline" : "Show answer outline";
    });
  });
}

function exportProgress() {
  const blob = new Blob([JSON.stringify(loadStore(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "soit-progress.json";
  a.click();
}

function importProgress(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      saveStore({ ...loadStore(), ...data });
      location.reload();
    } catch {
      alert("Invalid progress file.");
    }
  };
  reader.readAsText(file);
}

function resetScope(prefix) {
  if (!confirm("Reset progress for this page? This cannot be undone unless you exported a backup.")) return;
  const store = loadStore();
  Object.keys(store).forEach((k) => {
    if (!prefix || k.startsWith(prefix)) delete store[k];
  });
  saveStore(store);
  location.reload();
}

function initProgress() {
  if (!storageAvailable() && !document.querySelector("[data-storage-warn]")) {
    const warn = document.createElement("div");
    warn.className = "alert alert-warning mt-3";
    warn.dataset.storageWarn = "1";
    warn.textContent = "This browser is blocking localStorage (private window or file restrictions). Progress will not survive refresh.";
    document.querySelector("main")?.prepend(warn);
  }
  bindTodos();
  bindMcq();
  bindWritten();
  updateBars();
}

document.addEventListener("DOMContentLoaded", () => {
  initProgress();
  document.querySelector("[data-export]")?.addEventListener("click", exportProgress);
  document.querySelector("[data-import]")?.addEventListener("change", (e) => {
    if (e.target.files[0]) importProgress(e.target.files[0]);
  });
  document.querySelector("[data-reset]")?.addEventListener("click", () => {
    resetScope(document.body.dataset.scope || "");
  });
});
