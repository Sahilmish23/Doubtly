const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Doubt = require('../models/Doubt');
const Answer = require('../models/Answer');

router.get('/', async (req, res) => {
  try {
    const activeUsers = await User.countDocuments();
    const totalDoubts = await Doubt.countDocuments();
    const totalAnswers = await Answer.countDocuments();
    
    // Calculate Average Response Time
    const doubts = await Doubt.find().select('_id createdAt');
    const firstAnswers = await Answer.aggregate([
      { $sort: { createdAt: 1 } },
      { $group: { _id: "$doubtId", firstAnswerAt: { $first: "$createdAt" } } }
    ]);
    
    const firstAnswerMap = {};
    firstAnswers.forEach(a => {
      if (a._id) firstAnswerMap[a._id.toString()] = a.firstAnswerAt;
    });
    
    let totalTimeMs = 0;
    let answeredCounts = 0;
    
    for (const d of doubts) {
      const firstAt = firstAnswerMap[d._id.toString()];
      if (firstAt) {
        answeredCounts++;
        totalTimeMs += (new Date(firstAt).getTime() - new Date(d.createdAt).getTime());
      }
    }
    
    let avgResponseMins = 0;
    if (answeredCounts > 0) {
      avgResponseMins = Math.round((totalTimeMs / answeredCounts) / (1000 * 60)); // convert MS to Minutes
    }

    res.json({
      activeUsers,
      totalDoubts,
      totalAnswers,
      solvedCount: answeredCounts,
      avgResponseMins
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
