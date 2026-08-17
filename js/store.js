const STORE_KEY = "soit-tracker-v1";

function loadStore() {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function readEntry(id) {
  const v = loadStore()[id];
  if (v === true) return { done: true };
  if (v === false || v == null) return { done: false };
  if (typeof v === "object") return v;
  return { done: false };
}

function isDone(id) {
  return !!readEntry(id).done;
}

function setDone(id, done, extra = {}) {
  const store = loadStore();
  if (!done) {
    delete store[id];
  } else {
    store[id] = { done: true, at: Date.now(), ...extra };
  }
  saveStore(store);
}

function storageAvailable() {
  try {
    const k = "__soit_test__";
    localStorage.setItem(k, "1");
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}
