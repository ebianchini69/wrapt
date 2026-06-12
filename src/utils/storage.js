/**
 * Storage adapter. Usa window.storage (Capacitor) se disponibile; altrimenti
 * IndexedDB (quota molto più grande di localStorage → niente "foto troppo pesanti"
 * con le 18 foto). Fallback finale su localStorage.
 */

const local = {
  get: (key) => Promise.resolve({ value: localStorage.getItem(key) }),
  set: (key, value) => { localStorage.setItem(key, value); return Promise.resolve(); },
  remove: (key) => { localStorage.removeItem(key); return Promise.resolve(); },
};

function idbStorage() {
  const DB = "wrapped18", STORE = "kv";
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE); };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  return {
    get: async (key) => {
      try {
        const db = await open();
        return await new Promise((res) => {
          const rq = db.transaction(STORE, "readonly").objectStore(STORE).get(key);
          rq.onsuccess = () => res({ value: rq.result != null ? rq.result : null });
          rq.onerror = () => res({ value: null });
        });
      } catch (e) { return { value: null }; }
    },
    set: async (key, value) => {
      const db = await open();
      return await new Promise((res, rej) => {
        const tx = db.transaction(STORE, "readwrite");
        tx.objectStore(STORE).put(value, key);
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
      });
    },
    remove: async (key) => {
      try {
        const db = await open();
        await new Promise((res) => {
          const tx = db.transaction(STORE, "readwrite");
          tx.objectStore(STORE).delete(key);
          tx.oncomplete = () => res(); tx.onerror = () => res();
        });
      } catch (e) { /* */ }
    },
  };
}

export function getStorage() {
  if (typeof window !== "undefined" && window.storage) return window.storage;
  try { if (typeof indexedDB !== "undefined") return idbStorage(); } catch (e) { /* */ }
  return local;
}
