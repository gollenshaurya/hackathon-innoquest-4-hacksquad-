/**
 * Mindmap Component
 * Kuku generates a mindmap (center + branches) from notes
 */

import React, { useState } from 'react';
import { mindmapAPI } from '../../services/api';
import NotesUpload from '../NotesUpload/NotesUpload';

export default function Mindmap({ onBack }) {
  const [notesText, setNotesText] = useState('');
  const [mindmap, setMindmap] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('input'); // 'input' | 'map'
  const [maxBranches, setMaxBranches] = useState(6);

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
      const res = await mindmapAPI.generate(notesText, maxBranches);
      setMindmap(res.data.mindmap || { center: 'Main Topic', branches: [] });
      setStep('map');
    } catch (err) {
      setError(err.response?.data?.message || 'Kuku could not generate a mindmap.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'input') {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-2xl font-bold text-gray-800">🗺️ Mindmap</h3>
            <span className="px-2 py-0.5 rounded text-sm font-medium bg-amber-100 text-amber-800">Powered by Kuku</span>
          </div>
          {onBack && (
            <button onClick={onBack} className="text-gray-600 hover:text-gray-800 font-medium">
              ← Back
            </button>
          )}
        </div>
        <p className="text-gray-600 mb-4">
          Kuku turns your notes into a mindmap: a central topic with branches and sub-points. Upload or paste text to generate.
        </p>

        <NotesUpload
          onNotesExtracted={(text) => handleNotesExtracted(text)}
          onLoading={setLoading}
        />

        {notesText && (
          <div className="mt-4">
            <label className="block text-gray-700 font-semibold mb-2">Max branches</label>
            <select
              value={maxBranches}
              onChange={(e) => setMaxBranches(Number(e.target.value))}
              className="w-full max-w-xs px-4 py-2 border border-gray-300 rounded-lg"
            >
              {[4, 5, 6, 8, 10].map((n) => (
                <option key={n} value={n}>{n} branches</option>
              ))}
            </select>
            <button
              onClick={handleGenerateWithKuku}
              disabled={loading || !notesText.trim()}
              className="mt-4 w-full bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-6 rounded-lg disabled:opacity-50"
            >
              {loading ? 'Kuku is building your mindmap...' : '✨ Generate with Kuku'}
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

  const { center = 'Main Topic', branches = [] } = mindmap || {};

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <h3 className="text-2xl font-bold text-gray-800">Your Mindmap</h3>
          <span className="px-2 py-0.5 rounded text-sm font-medium bg-amber-100 text-amber-800">by Kuku</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => { setStep('input'); setMindmap(null); }}
            className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded font-medium"
          >
            New mindmap
          </button>
          {onBack && (
            <button onClick={onBack} className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded font-medium">
              ← Back
            </button>
          )}
        </div>
      </div>

      {/* Mindmap layout: center node, then branches */}
      <div className="mindmap-container overflow-x-auto">
        <div className="flex flex-col items-center min-w-0">
          {/* Center node */}
          <div className="rounded-xl bg-amber-500 text-white px-6 py-4 text-center font-bold text-lg shadow-lg max-w-md">
            {center}
          </div>
          {/* Connector line (visual) */}
          {branches.length > 0 && (
            <div className="w-0.5 h-6 bg-amber-300 my-1" />
          )}
          {/* Branches grid */}
          <div className="grid gap-4 mt-4 w-full max-w-4xl mx-auto sm:grid-cols-2 lg:grid-cols-3">
            {branches.map((branch, idx) => (
              <div
                key={idx}
                className="rounded-lg border-2 border-amber-200 bg-amber-50 p-4"
              >
                <div className="font-bold text-amber-900 mb-2 border-b border-amber-200 pb-2">
                  {branch.label}
                </div>
                <ul className="space-y-1 text-sm text-gray-700">
                  {(branch.children || []).map((child, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-amber-500 mt-0.5">•</span>
                      <span>{child}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {branches.length === 0 && (
        <p className="text-gray-500 text-center py-8">No branches generated. Try longer or more structured notes.</p>
      )}
    </div>
  );
}
