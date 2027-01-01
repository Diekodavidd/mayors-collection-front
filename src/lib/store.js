/* localStorage that never breaks the page when it is full or switched off */
export const store = {
  get(key, fallback = null) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch { /* fine without it */ }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch { /* fine without it */ }
  },
};
