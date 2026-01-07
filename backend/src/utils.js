export function cosineSimilarity(a, b) {
  const dot = a.reduce((sum, v, i) => sum + v * b[i], 0);
  const magA = Math.sqrt(a.reduce((sum, v) => sum + v * v, 0));
  const magB = Math.sqrt(b.reduce((sum, v) => sum + v * v, 0));
  return dot / (magA * magB);
}

export function isCritical(text) {
  const keywords = ["please", "important", "remember", "finally", "health"];
  return keywords.some(k => text.toLowerCase().includes(k));
}
