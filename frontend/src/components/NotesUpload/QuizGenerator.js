/**
 * Quiz Generator Component
 * Kuku turns notes into multiple-choice quizzes
 */

import React, { useState } from 'react';
import { quizzesAPI } from '../../services/api';

export default function QuizGenerator({ notesText, onQuizCreated, onBack }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    numQuestions: 5,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setError('');
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'numQuestions' ? parseInt(value) : value,
    }));
  };

  const handleGeneratePreview = () => {
    if (!formData.title) {
      setError('Quiz title is required');
      return;
    }
    if (!notesText) {
      setError('Please upload or paste notes before previewing');
      return;
    }
    // Simulate generating preview
    setPreview({
      title: formData.title,
      questionCount: formData.numQuestions,
    });
  };

  const handleCreateQuiz = async () => {
    if (!formData.title || !notesText) {
      setError('Quiz title and notes text are required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await quizzesAPI.generate(
        formData.title,
        formData.description,
        notesText, // renamed on backend to notes
        formData.numQuestions
      );

      onQuizCreated(response.data.quiz);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <h3 className="text-2xl font-bold text-gray-800">Generate Quiz</h3>
        <span className="px-2 py-0.5 rounded text-sm font-medium bg-indigo-100 text-indigo-800">Powered by Kuku</span>
      </div>
      <p className="text-gray-600 mb-4">Kuku turns your notes into multiple-choice questions. Set a title and how many questions you want.</p>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

      <div className="space-y-4">
        <div>
          <label className="block text-gray-700 font-semibold mb-2">Quiz Title *</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="e.g., Machine Learning Fundamentals"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-semibold mb-2">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Write a brief description of the quiz..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="3"
          />
        </div>

        <div>
          <label className="block text-gray-700 font-semibold mb-2">Number of Questions</label>
          <select
            name="numQuestions"
            value={formData.numQuestions}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {[3, 5, 7, 10, 15, 20].map((num) => (
              <option key={num} value={num}>
                {num} questions
              </option>
            ))}
          </select>
        </div>

        <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
          <p className="text-sm text-gray-700">
            <strong>Notes length:</strong> {notesText.length} characters
          </p>
          {notesText && (
            <div className="mt-2 p-2 bg-white border rounded max-h-32 overflow-auto text-xs text-gray-800">
              <strong>Preview:</strong> {notesText.slice(0, 200)}{notesText.length > 200 ? '...' : ''}
            </div>
          )}
          <p className="text-sm text-gray-700 mt-1">
            <strong>Kuku will create:</strong> {formData.numQuestions} multiple-choice questions
          </p>
          <p className="text-sm text-gray-700 mt-1">
            <strong>Points:</strong> {formData.numQuestions * 10} total (10 points per correct answer)
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleCreateQuiz}
            disabled={loading || !formData.title || !notesText}
            className="flex-1 bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-2 rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Kuku is generating...' : '✨ Generate with Kuku'}
          </button>
          <button
            onClick={onBack}
            className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 rounded-lg transition"
          >
            ← Back
          </button>
        </div>
      </div>

      {preview && (
        <div className="mt-6 p-4 bg-indigo-50 border border-indigo-200 rounded-lg">
          <h4 className="font-bold text-indigo-800 mb-2">✓ Preview</h4>
          <p className="text-indigo-700">
            Kuku will create &quot;{preview.title}&quot; with {preview.questionCount} questions.
          </p>
        </div>
      )}
    </div>
  );
}
