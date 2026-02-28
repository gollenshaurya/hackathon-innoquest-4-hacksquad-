/**
 * Leaderboard Routes
 * Handles global rankings and user statistics
 * Extensible for: weekly/monthly leaderboards, regional rankings, achievements
 */

const express = require('express');
const User = require('../models/User');
const QuizAttempt = require('../models/QuizAttempt');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

/**
 * GET /api/leaderboard
 * Get global leaderboard (top users by total points)
 */
router.get('/', async (req, res) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const skip = (page - 1) * limit;

    const leaderboard = await User.find()
      .sort({ totalPoints: -1, quizzesCompleted: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('username totalPoints quizzesCompleted createdAt');

    const totalUsers = await User.countDocuments();

    res.json({
      leaderboard: leaderboard.map((user, index) => ({
        rank: skip + index + 1,
        username: user.username,
        totalPoints: user.totalPoints,
        quizzesCompleted: user.quizzesCompleted,
        joinDate: user.createdAt,
      })),
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * GET /api/leaderboard/user-rank/:userId
 * Get a specific user's current rank
 */
router.get('/user-rank/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const rank = await User.countDocuments({
      totalPoints: { $gt: user.totalPoints },
    });

    res.json({
      username: user.username,
      totalPoints: user.totalPoints,
      rank: rank + 1,
      quizzesCompleted: user.quizzesCompleted,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

/**
 * GET /api/leaderboard/my-stats
 * Get current user's stats and rank (requires auth)
 */
router.get('/my-stats', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const rank = await User.countDocuments({
      totalPoints: { $gt: user.totalPoints },
    });

    const recentAttempts = await QuizAttempt.find({ user: req.userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('score maxScore percentageScore createdAt')
      .lean();

    res.json({
      username: user.username,
      totalPoints: user.totalPoints,
      rank: rank + 1,
      quizzesCompleted: user.quizzesCompleted,
      email: user.email,
      recentAttempts,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
