const express = require('express');
const router = express.Router();
const User = require('../models/User');

const buildAggregation = (filter) => {
  let dateMatch = [];
  if (filter === 'month') {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    dateMatch = [{ $match: { createdAt: { $gte: startOfMonth } } }];
  }

  return [
    {
      $lookup: {
        from: 'answers',
        let: { uId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$userId', '$$uId'] } } },
          ...dateMatch
        ],
        as: 'userAnswers'
      }
    },
    {
      $lookup: {
        from: 'doubts',
        let: { uId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$userId', '$$uId'] } } },
          ...dateMatch
        ],
        as: 'userDoubts'
      }
    },
    {
      $addFields: {
        answersCount: { $size: '$userAnswers' },
        doubtsCount: { $size: '$userDoubts' },
        totalUpvotes: { $sum: '$userAnswers.upvotes' }
      }
    },
    {
      $addFields: {
        points: {
          $add: [
            { $multiply: ['$answersCount', 10] },
            { $multiply: ['$totalUpvotes', 5] },
            { $multiply: ['$doubtsCount', 2] }
          ]
        }
      }
    },
    {
      $project: {
        password: 0,
        userAnswers: 0,
        userDoubts: 0 
      }
    },
    {
      $sort: { points: -1, createdAt: 1 }
    }
  ];
};

// GET /api/leaderboard?filter=all|month
router.get('/', async (req, res) => {
  try {
    const { filter } = req.query;
    const pipeline = buildAggregation(filter);
    
    const users = await User.aggregate(pipeline);

    const top3 = users.slice(0, 3);
    const rest = users.slice(3);

    res.json({ top3, rest });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = { router, buildAggregation };
