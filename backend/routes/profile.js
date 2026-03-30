const express = require('express');
const router = express.Router();
const User = require('../models/User');
const auth = require('../middleware/auth');
const mongoose = require('mongoose');
const { buildAggregation } = require('./leaderboard');

// GET /api/profile/me — get logged-in user's profile
router.get('/me', auth, async (req, res) => {
  try {
    // Run the 'all' time aggregation for just this user
    const pipeline = [
      { $match: { _id: new mongoose.Types.ObjectId(req.user.id) } },
      ...buildAggregation('all')
    ];
    // Remove the $sort step appended by the builder
    pipeline.pop();

    const result = await User.aggregate(pipeline);
    
    if (!result || result.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const userProfile = result[0];
    res.json({ ...userProfile, answerCount: userProfile.answersCount });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
