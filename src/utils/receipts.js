// Receipt photos are too big for localStorage (about 5 MB total),
// so they live in IndexedDB: the browser's built-in database for files.
// Each photo is saved under the id of its transaction.

const DB_NAME = "expense-tracker";
const STORE = "receipts";

// Opens (or creates) the database. Returns a Promise.
function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// Runs one action on the receipts store and waits for it to finish
async function run(mode, action) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = action(tx.objectStore(STORE));
    tx.oncomplete = () => resolve(request ? request.result : undefined);
    tx.onerror = () => reject(tx.error);
  });
}

export function saveReceipt(id, blob) {
  return run("readwrite", (store) => store.put(blob, String(id)));
}

export function getReceipt(id) {
  return run("readonly", (store) => store.get(String(id)));
}

export function deleteReceipt(id) {
  return run("readwrite", (store) => store.delete(String(id)));
}

export function clearReceipts() {
  return run("readwrite", (store) => store.clear());
}

// Phone photos can be 5+ MB. This shrinks them to max 1200px wide as a JPEG
// (usually 100–300 KB) so lots of receipts still fit.
export function compressImage(file, maxSize = 1200) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not read image"))), "image/jpeg", 0.75);
    };
    img.onerror = () => reject(new Error("This file is not an image."));
    img.src = URL.createObjectURL(file);
  });
}
