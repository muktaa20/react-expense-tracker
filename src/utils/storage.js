// All saving/loading lives here. If we ever move to a real database,
// we only need to change this one file.

export function loadData(key, defaultValue) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : defaultValue;
  } catch {
    // Saved data is broken: start fresh instead of showing a blank page
    return defaultValue;
  }
}

export function saveData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}
