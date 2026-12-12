// Find the word whose half-open timing interval contains currentTime.
// The binary search is O(log n) and assumes words are sorted by start time.
export function findActiveWord(words, currentTime) {
  if (!Array.isArray(words) || words.length === 0 || !Number.isFinite(currentTime)) {
    return -1;
  }

  let low = 0;
  let high = words.length - 1;

  while (low <= high) {
    const mid = low + Math.floor((high - low) / 2);
    const word = words[mid];
    const start = Number(word?.start);
    const end = Number(word?.end);

    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return -1;
    }

    if (currentTime < start) {
      high = mid - 1;
    } else if (currentTime >= end) {
      low = mid + 1;
    } else {
      return mid;
    }
  }

  return -1;
}
