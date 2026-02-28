/**
 * QuizAttempt Model
 * Tracks user responses to quizzes and scores
 * Extensible for: time spent per question, detailed analytics, retry history
 */

const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    quiz: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },
    answers: [
      {
        questionId: mongoose.Schema.Types.ObjectId,
        selectedAnswer: Number, // index of selected option (0-3)
        isCorrect: Boolean,
      },
    ],
    score: {
      type: Number,
      required: true,
    },
    maxScore: {
      type: Number,
      required: true,
    },
    percentageScore: {
      type: Number,
      required: true,
    },
    timeTaken: Number, // seconds - Extensible: for performance metrics
    // Extensible fields:
    isRejected: {
      type: Boolean,
      default: false,
    },
    difficulty: String,
    feedbackNotes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
