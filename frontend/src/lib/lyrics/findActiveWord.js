
export function findActiveWord(words, currentTime) {
  if (!Array.isArray(words) || words.length === 0) {
    return -1;
  }

  let low = 0;
  let high = words.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const word = words[mid];

    if (currentTime < word.start) {
      high = mid - 1;
    } else if (currentTime >= word.end) {
      low = mid + 1;
    } else {
      return mid;
    }
  }

  return -1;
}
