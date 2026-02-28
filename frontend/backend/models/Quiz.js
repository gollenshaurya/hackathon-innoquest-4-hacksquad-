/**
 * Quiz Model
 * Stores quiz questions, answers, and metadata
 * Extensible for: difficulty levels, tags, images in questions, multimedia
 */

const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: true,
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: function (v) {
          return v.length === 4; // Always 4 options
        },
        message: 'Questions must have exactly 4 options',
      },
    },
    correctAnswer: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
    explanation: String, // Extensible: show after quiz completion
    // Extensible fields:
    imageUrl: String,
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
  },
  { timestamps: false }
);

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: String,
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questions: [questionSchema],
    notes: {
      type: String,
      required: true, // Original notes text
    },
    timeLimit: {
      type: Number,
      default: 300, // seconds (5 minutes)
    },
    tags: [String], // Extensible: for filtering/searching
    isPublic: {
      type: Boolean,
      default: true,
    },
    totalAttempts: {
      type: Number,
      default: 0,
    },
    averageScore: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Quiz', quizSchema);
