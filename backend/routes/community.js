const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const User = require('../models/User');

// GET /api/community/stats — specific community metrics
router.get('/stats', async (req, res) => {
  try {
    const totalMembers = await User.countDocuments();
    const totalPosts = await Post.countDocuments();
    const activePolls = await Post.countDocuments({ type: 'poll' });
    const eventsAnnouncements = await Post.countDocuments({ type: 'announcement' });

    res.json({
      totalMembers,
      totalPosts,
      activePolls,
      eventsAnnouncements
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
