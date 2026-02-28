/**
 * Quiz Taker Component
 * Interactive quiz interface with timer and multiple choice questions
 * Extensible for: question progress indicator, bookmarking, review mode
 */

import React, { useState, useEffect } from 'react';
import { quizzesAPI } from '../../services/api';

export default function QuizTaker({ quizId, onQuizComplete, onBack }) {
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Load quiz
  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const response = await quizzesAPI.getQuiz(quizId);
        setQuiz(response.data);
        setTimeRemaining(response.data.timeLimit);
        setAnswers(new Array(response.data.questions.length).fill(null));
      } catch (err) {
        setError('Failed to load quiz');
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [quizId]);

  // Timer effect
  useEffect(() => {
    if (!quiz || submitted || timeRemaining === null) return;

    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          handleSubmitQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz, submitted]);

  const handleSelectAnswer = (optionIndex) => {
    const newAnswers = [...answers];
    newAnswers[currentQuestion] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestion < quiz.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmitQuiz = async () => {
    if (answers.some((a) => a === null)) {
      setError('Please answer all questions');
      return;
    }

    setLoading(true);
    try {
      const formattedAnswers = answers.map((answer, idx) => ({
        questionIdx: idx,
        selectedAnswer: answer,
      }));

      const response = await quizzesAPI.submitQuiz(
        quizId,
        formattedAnswers,
        quiz.timeLimit - timeRemaining
      );

      setResult(response.data);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) return <div className="text-center py-8">Loading quiz...</div>;

  if (error && !quiz)
    return (
      <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
        {error}
      </div>
    );

  if (!quiz) return null;

  if (submitted && result) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8">
        <h3 className="text-3xl font-bold text-green-600 mb-4 text-center">Quiz Completed! 🎉</h3>

        <div className="grid grid-cols-2 gap-4 mb-6 md:grid-cols-4">
          <div className="bg-blue-50 p-4 rounded">
            <p className="text-2xl font-bold text-blue-600">{result.score}</p>
            <p className="text-gray-600">Points Earned</p>
          </div>
          <div className="bg-purple-50 p-4 rounded">
            <p className="text-2xl font-bold text-purple-600">{result.percentageScore}%</p>
            <p className="text-gray-600">Correct</p>
          </div>
          <div className="bg-green-50 p-4 rounded">
            <p className="text-2xl font-bold text-green-600">{result.correctAnswers}</p>
            <p className="text-gray-600">Right Answers</p>
          </div>
          <div className="bg-orange-50 p-4 rounded">
            <p className="text-2xl font-bold text-orange-600">{result.totalQuestions}</p>
            <p className="text-gray-600">Total Questions</p>
          </div>
        </div>

        {/* Answer Key */}
        <div className="mt-8 border-t pt-6">
          <h4 className="text-xl font-bold text-gray-800 mb-4">📋 Answer Key</h4>
          <div className="space-y-4">
            {quiz.questions.map((q, idx) => {
              const userChoice = answers[idx];
              const correctIdx = q.correctAnswer;
              const isCorrect = userChoice === correctIdx;
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-lg border-2 ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}
                >
                  <p className="font-semibold text-gray-800 mb-2">
                    Q{idx + 1}. {q.question}
                  </p>
                  <p className="text-sm text-gray-600">
                    <span className={isCorrect ? 'text-green-700 font-medium' : 'text-red-700'}>
                      Your answer: {q.options[userChoice] ?? '—'}
                    </span>
                    {!isCorrect && (
                      <>
                        {' · '}
                        <span className="text-green-700 font-medium">
                          Correct: {q.options[correctIdx]}
                        </span>
                      </>
                    )}
                  </p>
                  <p className="text-lg mt-1">{isCorrect ? '✓ Correct' : '✗ Incorrect'}</p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => onQuizComplete(result)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded"
          >
            ← Back to Home
          </button>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const selectedAnswer = answers[currentQuestion];

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-2xl font-bold text-gray-800">
            {quiz.title}
          </h3>
          <span className="px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800">by Kuku</span>
        </div>
        <div className="text-2xl font-bold text-red-600">
          ⏱ {formatTime(timeRemaining)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all"
          style={{
            width: `${((currentQuestion + 1) / quiz.questions.length) * 100}%`,
          }}
        />
      </div>

      {/* Question Counter */}
      <p className="text-gray-600 mb-4 font-semibold">
        Question {currentQuestion + 1} of {quiz.questions.length}
      </p>

      {/* Question */}
      <div className="mb-6">
        <h4 className="text-xl font-bold text-gray-800 mb-4">{question.question}</h4>

        {/* Options */}
        <div className="space-y-3">
          {question.options.map((option, idx) => (
            <label
              key={idx}
              className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                selectedAnswer === idx
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-blue-300'
              }`}
            >
              <input
                type="radio"
                name="answer"
                value={idx}
                checked={selectedAnswer === idx}
                onChange={() => handleSelectAnswer(idx)}
                className="w-4 h-4 text-blue-500"
              />
              <span className="ml-3 text-gray-800">{option}</span>
            </label>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex gap-3 justify-between">
        <button
          onClick={handlePreviousQuestion}
          disabled={currentQuestion === 0}
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded disabled:opacity-50"
        >
          ← Previous
        </button>

        {currentQuestion === quiz.questions.length - 1 ? (
          <button
            onClick={handleSubmitQuiz}
            disabled={answers.some((a) => a === null) || loading}
            className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded disabled:opacity-50"
          >
            {loading ? 'Submitting...' : '✓ Submit Quiz'}
          </button>
        ) : (
          <button
            onClick={handleNextQuestion}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
          >
            Next →
          </button>
        )}
      </div>
    </div>
  );
}
