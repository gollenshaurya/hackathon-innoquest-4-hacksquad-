/**
 * Leaderboard Component
 * Global rankings with top users by points
 * Extensible for: filtering by timeframe, achievements badges, export rankings
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { leaderboardAPI } from '../../services/api';

export default function Leaderboard() {
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const [leaderRes, statsRes] = await Promise.all([
          leaderboardAPI.getLeaderboard(50, page),
          leaderboardAPI.getMyStats().catch(() => null), // Optional
        ]);

        setLeaderboard(leaderRes.data.leaderboard);
        if (statsRes?.data) {
          setUserStats(statsRes.data);
        }
      } catch (err) {
        setError('Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [page]);

  if (loading) return <div className="text-center py-8">Loading leaderboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">🏅 Leaderboard</h2>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg font-semibold"
        >
          ← Back to Home
        </button>
      </div>
      {/* User's Stats Card */}
      {userStats && (
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
          <h3 className="text-2xl font-bold mb-4">Your Stats</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-4xl font-bold">#{userStats.rank}</p>
              <p className="text-blue-100">Your Rank</p>
            </div>
            <div>
              <p className="text-4xl font-bold">{userStats.totalPoints}</p>
              <p className="text-blue-100">Total Points</p>
            </div>
            <div>
              <p className="text-4xl font-bold">{userStats.quizzesCompleted}</p>
              <p className="text-blue-100">Quizzes Done</p>
            </div>
          </div>
        </div>
      )}

      {/* Global Leaderboard */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-4">
          <h3 className="text-2xl font-bold">Global Leaderboard</h3>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 m-4 rounded">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">Rank</th>
                <th className="px-6 py-3 text-left text-gray-700 font-semibold">Username</th>
                <th className="px-6 py-3 text-right text-gray-700 font-semibold">Points</th>
                <th className="px-6 py-3 text-right text-gray-700 font-semibold">Quizzes</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((user, idx) => (
                <tr
                  key={user.username}
                  className={`border-b transition ${
                    idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                  } hover:bg-blue-50`}
                >
                  <td className="px-6 py-4 font-bold">
                    <span className="text-2xl">
                      {user.rank === 1 ? '🥇' : user.rank === 2 ? '🥈' : user.rank === 3 ? '🥉' : user.rank}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-semibold text-gray-800">{user.username}</span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-bold">
                      {user.totalPoints}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-gray-600">
                    {user.quizzesCompleted}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex justify-center items-center gap-3 py-4 px-6 border-t">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded disabled:opacity-50"
          >
            ← Previous
          </button>
          <span className="text-gray-600 font-semibold">Page {page}</span>
          <button
            onClick={() => setPage(page + 1)}
            className="bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}
