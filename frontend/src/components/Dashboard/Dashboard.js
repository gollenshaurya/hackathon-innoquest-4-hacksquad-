/**
 * Dashboard Component
 * Home: past quizzes, stats, Create Quiz, Flashcards (Kuku), Leaderboard
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizzesAPI, leaderboardAPI } from '../../services/api';
import NotesUpload from '../NotesUpload/NotesUpload';
import QuizGenerator from '../NotesUpload/QuizGenerator';
import QuizTaker from '../QuizTaker/QuizTaker';
import FlashCards from '../FlashCards/FlashCards';
import Mindmap from '../Mindmap/Mindmap';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [step, setStep] = useState('menu'); // 'menu', 'upload', 'generate', 'take', 'flashcards', 'mindmap', 'browse'
  const [notesText, setNotesText] = useState('');
  const [quizToTake, setQuizToTake] = useState(null);
  const [createdQuiz, setCreatedQuiz] = useState(null);
  const [pastQuizzes, setPastQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quizzesLoading, setQuizzesLoading] = useState(false);

  // Load user data and stats
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem('user'));
        setUser(userData);

        const statsRes = await leaderboardAPI.getMyStats();
        setStats(statsRes.data);
      } catch (err) {
        console.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  // Load past/available quizzes when on home
  useEffect(() => {
    if (step !== 'menu') return;
    setQuizzesLoading(true);
    quizzesAPI
      .getQuizzes()
      .then((res) => setPastQuizzes(res.data || []))
      .catch(() => setPastQuizzes([]))
      .finally(() => setQuizzesLoading(false));
  }, [step]);

  const handleNotesExtracted = (text, fileName) => {
    setNotesText(text);
    setStep('generate');
  };

  const handleQuizCreated = (quiz) => {
    setCreatedQuiz(quiz);
    setQuizToTake(quiz._id);
    setStep('take');
  };

  const handleStartQuiz = (quizId) => {
    setQuizToTake(quizId);
    setStep('take');
  };

  const handleQuizComplete = (result) => {
    setStep('menu');
    setQuizToTake(null);
    // Reload stats
    leaderboardAPI.getMyStats().then((res) => setStats(res.data));
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (loading) return <div className="text-center py-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Nav Bar */}
        <nav className="bg-transparent rounded-lg p-3 mb-6 flex flex-wrap items-center justify-between gap-2">
          {/* site branding */}
          <div className="text-2xl font-extrabold italic text-white select-none">
            Jignyasa
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setStep('menu')}
              className={`px-4 py-2 rounded-lg font-semibold ${
                step === 'menu'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-400 text-white hover:bg-blue-500'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setStep('upload')}
              className={`px-4 py-2 rounded-lg font-semibold ${
                step === 'upload' || step === 'generate'
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-400 text-white hover:bg-blue-500'
              }`}
            >
              Create Quiz
            </button>
            <button
              onClick={() => setStep('flashcards')}
              className={`px-4 py-2 rounded-lg font-semibold ${
                step === 'flashcards'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-indigo-400 text-white hover:bg-indigo-500'
              }`}
            >
              Flashcards
            </button>
            <button
              onClick={() => setStep('mindmap')}
              className={`px-4 py-2 rounded-lg font-semibold ${
                step === 'mindmap'
                  ? 'bg-amber-600 text-white'
                  : 'bg-amber-400 text-white hover:bg-amber-500'
              }`}
            >
              Mindmap
            </button>
            <button
              onClick={() => navigate('/leaderboard')}
              className="px-4 py-2 rounded-lg font-semibold bg-orange-400 text-white hover:bg-orange-500"
            >
              Leaderboard
            </button>
          </div>
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg font-semibold bg-red-400 text-white hover:bg-red-500"
          >
            Logout
          </button>
        </nav>

        {/* Header with User Stats (on home only) */}
        {stats && step === 'menu' && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-bold text-gray-800">
                  Welcome, {user?.username}! 👋
                </h2>
                <p className="text-gray-600 mt-1">Home — past quizzes, Kuku flashcards, or mindmap</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-blue-600">
                  {stats.totalPoints} 🏆
                </p>
                <p className="text-gray-600 text-sm">Total Points</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-6">
              <div className="bg-blue-50 p-4 rounded">
                <p className="text-2xl font-bold text-blue-600">#{stats.rank}</p>
                <p className="text-gray-600 text-sm">Global Rank</p>
              </div>
              <div className="bg-green-50 p-4 rounded">
                <p className="text-2xl font-bold text-green-600">{stats.quizzesCompleted}</p>
                <p className="text-gray-600 text-sm">Quizzes Completed</p>
              </div>
              <div className="bg-purple-50 p-4 rounded">
                <p className="text-2xl font-bold text-purple-600">
                  {stats.recentAttempts?.[0]?.percentageScore || 0}%
                </p>
                <p className="text-gray-600 text-sm">Best Score</p>
              </div>
            </div>
          </div>
        )}

        {/* Home: Past Quizzes + Actions */}
        {step === 'menu' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              <button
                onClick={() => setStep('upload')}
                className="bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg p-6 text-center transition shadow-md"
              >
                <p className="text-3xl mb-2">📝</p>
                <p className="font-bold">Create New Quiz</p>
              </button>
              <button
                onClick={() => setStep('flashcards')}
                className="bg-gradient-to-br from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-lg p-6 text-center transition shadow-md"
              >
                <p className="text-3xl mb-2">🃏</p>
                <p className="font-bold">Flashcards (Kuku)</p>
              </button>
              <button
                onClick={() => setStep('mindmap')}
                className="bg-gradient-to-br from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg p-6 text-center transition shadow-md"
              >
                <p className="text-3xl mb-2">🗺️</p>
                <p className="font-bold">Mindmap (Kuku)</p>
              </button>
              <button
                onClick={() => navigate('/leaderboard')}
                className="bg-gradient-to-br from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white rounded-lg p-6 text-center transition shadow-md"
              >
                <p className="text-3xl mb-2">🏅</p>
                <p className="font-bold">Leaderboard</p>
              </button>
            </div>

            {/* Past Quizzes */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Past Quizzes</h3>
              {quizzesLoading ? (
                <p className="text-gray-500">Loading quizzes...</p>
              ) : pastQuizzes.length === 0 ? (
                <p className="text-gray-500">No quizzes yet. Create one from your notes!</p>
              ) : (
                <div className="space-y-3">
                  {pastQuizzes.map((q) => (
                    <div
                      key={q._id}
                      className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">{q.title}</p>
                        <p className="text-sm text-gray-600">
                          {q.questions?.length || 0} questions · {q.creator?.username || 'Unknown'}
                        </p>
                      </div>
                      <button
                        onClick={() => handleStartQuiz(q._id)}
                        className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
                      >
                        Take Quiz
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Attempts */}
            {stats?.recentAttempts && stats.recentAttempts.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Recent Attempts</h3>
                <div className="space-y-3">
                  {stats.recentAttempts.map((attempt, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div>
                        <p className="font-semibold text-gray-800">{attempt.quizTitle || `Attempt ${idx + 1}`}</p>
                        <p className="text-sm text-gray-600">
                          {new Date(attempt.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-blue-600">{attempt.percentageScore}%</p>
                        <p className="text-sm text-gray-600">
                          {attempt.score}/{attempt.maxScore} points
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {step === 'upload' && (
          <NotesUpload
            onNotesExtracted={handleNotesExtracted}
            onLoading={(isLoading) => {}}
          />
        )}

        {step === 'generate' && (
          <QuizGenerator
            notesText={notesText}
            onQuizCreated={handleQuizCreated}
            onBack={() => setStep('upload')}
          />
        )}

        {step === 'take' && quizToTake && (
          <QuizTaker
            quizId={quizToTake}
            onQuizComplete={handleQuizComplete}
            onBack={() => setStep('menu')}
          />
        )}

        {step === 'flashcards' && (
          <FlashCards onBack={() => setStep('menu')} />
        )}

        {step === 'mindmap' && (
          <Mindmap onBack={() => setStep('menu')} />
        )}
      </div>
    </div>
  );
}
