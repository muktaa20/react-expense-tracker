// Tags are short labels like "Goa Trip" or "Work" on a transaction.
// Stored as an array: tags: ["Goa Trip", "Work"]

export const MAX_TAGS = 5;
export const MAX_TAG_LENGTH = 20;

// "goa trip, Work,  ,goa trip" -> ["goa trip", "Work"]
// (trims spaces, drops empty ones and duplicates, limits count and length)
export function parseTags(text) {
  const result = [];
  text.split(",").forEach((raw) => {
    const tag = raw.trim().slice(0, MAX_TAG_LENGTH);
    const duplicate = result.some((t) => t.toLowerCase() === tag.toLowerCase());
    if (tag && !duplicate && result.length < MAX_TAGS) result.push(tag);
  });
  return result;
}

// Every tag used in any transaction, A–Z
export function getAllTags(transactions) {
  const set = new Set();
  transactions.forEach((t) => (t.tags || []).forEach((tag) => set.add(tag)));
  return [...set].sort((a, b) => a.localeCompare(b));
}
