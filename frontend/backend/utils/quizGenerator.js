/**
 * Quiz Generator Utility — Kuku (Mock AI)
 * Converts notes text into multiple-choice questions
 * Same Kuku brand powers both quiz generation and fill-in-the-blank flashcards
 */

/**
 * Generate quiz from notes text
 * @param {string} notesText - Raw text from uploaded notes
 * @param {number} numQuestions - Number of questions to generate (default: 5)
 * @returns {Array} Array of question objects with options and correct answers
 */
const generateQuizFromNotes = (notesText, numQuestions = 5) => {
  // Step 1: Split notes into sentences
  const sentences = notesText
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20); // Filter out very short sentences

  if (sentences.length < numQuestions) {
    console.warn(`Not enough content. Found ${sentences.length} sentences, need ${numQuestions}`);
  }

  const questions = [];

  // Step 2: Extract key sentences for questions
  const selectedSentences = sentences.slice(0, Math.min(numQuestions, sentences.length));

  selectedSentences.forEach((sentence, index) => {
    const question = generateQuestionFromSentence(sentence, index);
    if (question) {
      questions.push(question);
    }
  });

  return questions;
};

/**
 * Generate a single MCQ from a sentence
 * @param {string} sentence - Source sentence
 * @param {number} questionIndex - Index for variation
 * @returns {Object} Question object with options and correct answer
 */
const generateQuestionFromSentence = (sentence, questionIndex) => {
  // Extract main terms from sentence
  const keywords = extractKeywords(sentence);

  if (keywords.length < 2) {
    return null; // Not enough info to generate question
  }

  // Create question variations
  const questionTypes = [
    () => generateDefinitionQuestion(sentence, keywords),
    () => generateFactQuestion(sentence, keywords),
    () => generateCompletionQuestion(sentence, keywords),
  ];

  // Select question type based on index
  const questionGenerator = questionTypes[questionIndex % questionTypes.length];
  return questionGenerator();
};

/**
 * Extract important keywords from sentence
 */
const extractKeywords = (sentence) => {
  const stopWords = new Set([
    'the',
    'a',
    'an',
    'and',
    'or',
    'but',
    'is',
    'was',
    'are',
    'were',
    'to',
    'in',
    'on',
    'at',
    'by',
    'for',
    'of',
  ]);

  return sentence
    .toLowerCase()
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 3 &&
        !stopWords.has(word) &&
        /^[a-z]+$/.test(word.replace(/[^a-z]/g, ''))
    )
    .slice(0, 5);
};

/**
 * Generate "What is X?" style question
 */
const generateDefinitionQuestion = (sentence, keywords) => {
  const term = keywords[0] || 'this concept';
  const correctAnswer = generateOption(sentence);

  return {
    question: `What is meant by "${term}" in the context of the provided notes?`,
    options: [correctAnswer, generateDistractor(1), generateDistractor(2), generateDistractor(3)],
    correctAnswer: 0, // Correct answer is always first
  };
};

/**
 * Generate fact-based question (e.g., "According to the notes...")
 */
const generateFactQuestion = (sentence, keywords) => {
  const correctAnswer = generateOption(sentence);

  return {
    question: `According to the notes, what is stated about ${keywords.join(' and ')}?`,
    options: [correctAnswer, generateDistractor(1), generateDistractor(2), generateDistractor(3)],
    correctAnswer: 0,
  };
};

/**
 * Generate fill-in-the-blank style question
 */
const generateCompletionQuestion = (sentence, keywords) => {
  const term = keywords[0];
  const correctAnswer = sentence.substring(0, 50) + '...';

  return {
    question: `Complete this statement: "When discussing ${term}, the notes mention ___"`,
    options: [correctAnswer, generateDistractor(1), generateDistractor(2), generateDistractor(3)],
    correctAnswer: 0,
  };
};

/**
 * Generate correct answer option (from original text)
 */
const generateOption = (text) => {
  return text.substring(0, Math.min(80, text.length)) + (text.length > 80 ? '...' : '');
};

/**
 * Generate plausible but incorrect distractors
 */
const generateDistractor = (index) => {
  const distractors = [
    'This concept is primarily used in historical contexts only.',
    'The definition provided in the notes is contradictory.',
    'This primarily relates to advanced theoretical applications.',
    'The notes suggest this is outdated information.',
    'This applies exclusively to international standards.',
  ];
  return distractors[index % distractors.length];
};

module.exports = {
  generateQuizFromNotes,
  generateQuestionFromSentence,
  extractKeywords,
};
