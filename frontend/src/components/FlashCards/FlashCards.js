/**
 * FlashCards Component
 * Fill-in-the-blank cards: front = sentence with blank, back = answer (Kuku)
 */

import React, { useState } from 'react';
import { flashcardsAPI } from '../../services/api';
import NotesUpload from '../NotesUpload/NotesUpload';

export default function FlashCards({ onBack }) {
  const [notesText, setNotesText] = useState('');
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('input'); // 'input' | 'cards'
  const [flipped, setFlipped] = useState({});
  const [maxCards, setMaxCards] = useState(10);

  const handleNotesExtracted = (text) => {
    setNotesText(text);
  };

  const handleGenerateWithKuku = async () => {
    if (!notesText || notesText.trim().length < 30) {
      setError('Please upload or paste notes (at least 30 characters) first.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await flashcardsAPI.generate(notesText, maxCards);
      setCards(res.data.cards || []);
      setStep('cards');
      setFlipped({});
    } catch (err) {
      setError(err.response?.data?.message || 'Kuku could not generate flashcards.');
    } finally {
      setLoading(false);
    }
  };

  const toggleFlip = (idx) => {
    setFlipped((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (step === 'input') {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-gray-800">🃏 Flashcards with Kuku</h3>
          {onBack && (
            <button
              onClick={onBack}
              className="text-gray-600 hover:text-gray-800 font-medium"
            >
              ← Back
            </button>
          )}
        </div>
        <p className="text-gray-600 mb-4">
          Kuku generates fill-in-the-blank cards from your notes. Each card shows a sentence with a blank; flip to see the answer.
        </p>

        <NotesUpload
          onNotesExtracted={(text) => handleNotesExtracted(text)}
          onLoading={setLoading}
        />

        {notesText && (
          <div className="mt-4">
            <label className="block text-gray-700 font-semibold mb-2">Max cards</label>
            <select
              value={maxCards}
              onChange={(e) => setMaxCards(Number(e.target.value))}
              className="w-full max-w-xs px-4 py-2 border border-gray-300 rounded-lg"
            >
              {[5, 10, 15, 20].map((n) => (
                <option key={n} value={n}>{n} cards</option>
              ))}
            </select>
            <button
              onClick={handleGenerateWithKuku}
              disabled={loading || !notesText.trim()}
              className="mt-4 w-full bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50"
            >
              {loading ? 'Kuku is thinking...' : '✨ Generate with Kuku'}
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-bold text-gray-800">Your Kuku Flashcards</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setStep('input')}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded font-medium"
          >
            New set
          </button>
          {onBack && (
            <button
              onClick={onBack}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded font-medium"
            >
              ← Back
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, idx) => {
          const blank = card.blank ?? card.sentence ?? '';
          const answer = card.answer ?? card.term ?? '';
          return (
            <div
              key={idx}
              onClick={() => toggleFlip(idx)}
              className="min-h-[140px] p-5 rounded-lg border-2 border-indigo-200 bg-indigo-50 cursor-pointer hover:border-indigo-400 transition flex flex-col justify-center"
            >
              <p className="text-xs text-indigo-600 font-semibold mb-2">
                {flipped[idx] ? 'Answer' : 'Fill in the blank'}
              </p>
              <p className="font-medium text-gray-800 text-lg">
                {flipped[idx] ? answer : blank}
              </p>
              <p className="text-xs text-gray-500 mt-3">Tap to flip</p>
            </div>
          );
        })}
      </div>

      {cards.length === 0 && (
        <p className="text-gray-500 text-center py-8">No cards generated. Try more notes.</p>
      )}
    </div>
  );
}
