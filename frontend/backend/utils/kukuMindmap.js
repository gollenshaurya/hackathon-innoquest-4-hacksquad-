/**
 * Kuku - Mock AI for generating mindmaps from notes
 * Output: center node + branches with children
 */

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'was', 'are', 'were', 'to', 'in', 'on', 'at', 'by', 'for', 'of', 'it', 'its', 'this', 'that', 'as', 'with', 'from', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could', 'may', 'might', 'must', 'shall', 'should',
]);

/**
 * Get a short title from the first sentence (max ~40 chars)
 */
function getCenterFromNotes(notesText) {
  const first = notesText.split(/[.!?]+/).map((s) => s.trim()).filter(Boolean)[0] || '';
  if (first.length <= 45) return first || 'Main Topic';
  const words = first.split(/\s+/).slice(0, 8);
  return words.join(' ') + '...';
}

/**
 * Extract a short label from a sentence (first significant phrase)
 */
function getLabel(sentence, maxWords = 5) {
  const words = sentence
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w.toLowerCase().replace(/[^a-z]/g, '')));
  return words.slice(0, maxWords).join(' ') || sentence.slice(0, 40);
}

/**
 * Generate mindmap structure from notes using Kuku
 * @param {string} notesText - Raw notes
 * @param {number} maxBranches - Max main branches (default 6)
 * @returns {{ center: string, branches: Array<{ label: string, children: string[] }> }}
 */
function generateMindmapWithKuku(notesText, maxBranches = 6) {
  if (!notesText || notesText.trim().length < 30) {
    return { center: 'Main Topic', branches: [] };
  }

  const center = getCenterFromNotes(notesText);
  const sentences = notesText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  if (sentences.length === 0) {
    return { center, branches: [] };
  }

  const branches = [];
  const sentencesPerBranch = Math.max(1, Math.ceil(sentences.length / maxBranches));
  const actualBranches = Math.min(maxBranches, Math.ceil(sentences.length / Math.max(1, sentencesPerBranch)));

  for (let i = 0; i < actualBranches; i++) {
    const start = i * sentencesPerBranch;
    const chunk = sentences.slice(start, start + sentencesPerBranch + 2);
    const labelSentence = chunk[0] || '';
    const label = getLabel(labelSentence, 4);
    const children = chunk
      .slice(1, 5)
      .map((s) => (s.length > 80 ? s.slice(0, 77) + '...' : s))
      .filter(Boolean);
    branches.push({ label, children });
  }

  return { center, branches };
}

module.exports = {
  generateMindmapWithKuku,
  getCenterFromNotes,
};
