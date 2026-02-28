/**
 * Notes Upload Component
 * Handles file uploads and text input for notes
 * Extensible for: PDF parsing, drag-drop, progress bar
 */

import React, { useState } from 'react';
import { notesAPI } from '../../services/api';

export default function NotesUpload({ onNotesExtracted, onLoading }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [manualText, setManualText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [uploadMode, setUploadMode] = useState('file'); // 'file' or 'manual'

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      // allow any file whose name ends with .txt, .md, or .pdf
      if (!file.name.match(/\.(txt|md|pdf)$/i)) {
        setError('Only .txt, .md or .pdf files are supported');
        return;
      }
      // remove size restriction - backend accepts very large uploads now
      // if (file.size > 50 * 1024 * 1024) {
      //   setError('File size must be less than 50MB');
      //   return;
      // }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      setError('Please select a file');
      return;
    }

    setLoading(true);
    onLoading(true);
    try {
      const response = await notesAPI.upload(selectedFile);
      setSelectedFile(null);
      onNotesExtracted(response.data.content, response.data.fileName);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
      onLoading(false);
    }
  };

  const handleManualText = () => {
    // accept any length of notes; user is requesting maximum words
    setError('');
    setManualText('');
    onNotesExtracted(manualText, 'Manual Input');
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-2xl font-bold text-gray-800 mb-4">Upload Notes</h3>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}

      {/* Mode Selection */}
      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setUploadMode('file')}
          className={`px-4 py-2 rounded font-semibold ${
            uploadMode === 'file'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          Upload File
        </button>
        <button
          onClick={() => setUploadMode('manual')}
          className={`px-4 py-2 rounded font-semibold ${
            uploadMode === 'manual'
              ? 'bg-blue-500 text-white'
              : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
          }`}
        >
          Paste Text
        </button>
      </div>

      {/* File Upload Mode */}
      {uploadMode === 'file' && (
        <div className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center">
          <input
            type="file"
            id="file-input"
            onChange={handleFileSelect}
            className="hidden"
            accept=".txt,.md"
          />
          <label htmlFor="file-input" className="cursor-pointer">
            <p className="text-gray-600 mb-2">Click to select or drag and drop</p>
            <p className="text-sm text-gray-500">.txt, .md or .pdf files</p>
          </label>
          {selectedFile && (
            <p className="text-green-600 mt-2 font-semibold">✓ {selectedFile.name}</p>
          )}
          <button
            onClick={handleFileUpload}
            disabled={!selectedFile || loading}
            className="mt-4 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded disabled:opacity-50"
          >
            {loading ? 'Uploading...' : 'Upload'}
          </button>
        </div>
      )}

      {/* Manual Text Mode */}
      {uploadMode === 'manual' && (
        <div>
          <textarea
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder="Paste your notes here (minimum 50 characters)..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows="8"
          />
          <div className="mt-2 text-sm text-gray-600">
            {manualText.length} characters
          </div>
          <button
            onClick={handleManualText}
            disabled={false}
            className="mt-4 bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-6 rounded disabled:opacity-50"
          >
            Use These Notes
          </button>
        </div>
      )}
    </div>
  );
}
