/**
 * Kuku - Mock AI for generating fill-in-the-blank flashcards from notes
 * Each card: sentence with _____ and the answer word.
 */

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'was', 'are', 'were', 'to', 'in', 'on', 'at', 'by', 'for', 'of', 'it', 'its', 'this', 'that', 'as', 'with', 'from', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could', 'may', 'might', 'must', 'shall', 'should',
]);

const BLANK = '_____';

/**
 * Build fill-in-the-blank cards: replace one key word per sentence with _____
 * @returns {Array<{ blank: string, answer: string }>}
 */
function buildFillInBlankCards(notesText, maxCards = 15) {
  const sentences = notesText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20);

  const seen = new Set();
  const cards = [];

  for (const sentence of sentences) {
    if (cards.length >= maxCards) break;

    const words = sentence.split(/\s+/).filter((w) => w.length > 2);
    const importantWords = words.filter(
      (w) =>
        w.length > 3 &&
        !STOP_WORDS.has(w.toLowerCase().replace(/[^a-z]/g, '')) &&
        /[a-zA-Z]/.test(w)
    );

    for (let i = 0; i < importantWords.length && cards.length < maxCards; i++) {
      const rawWord = importantWords[i];
      const answer = rawWord.replace(/^[^a-zA-Z0-9]+|[^a-zA-Z0-9]+$/g, '');
      if (answer.length < 4 || seen.has(answer.toLowerCase())) continue;
      seen.add(answer.toLowerCase());

      const regex = new RegExp('\\b' + rawWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
      const blankSentence = sentence.replace(regex, BLANK).trim();
      if (blankSentence.indexOf(BLANK) === -1) continue;

      const blank = blankSentence.length > 140 ? blankSentence.substring(0, 140).trim() + '...' : blankSentence;
      cards.push({ blank, answer });
    }
  }

  return cards;
}

/**
 * Generate fill-in-the-blank flashcards from notes using Kuku (mock AI)
 * @param {string} notesText - Raw notes
 * @param {number} maxCards - Max number of cards (default 10)
 * @returns {Array<{ blank: string, answer: string }>}
 */
function generateFlashcardsWithKuku(notesText, maxCards = 10) {
  if (!notesText || notesText.trim().length < 30) {
    return [];
  }
  const cards = buildFillInBlankCards(notesText, Math.min(maxCards, 20));
  return cards.slice(0, maxCards);
}

module.exports = {
  generateFlashcardsWithKuku,
  buildFillInBlankCards,
};
