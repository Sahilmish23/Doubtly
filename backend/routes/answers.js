const express = require('express');
const router = express.Router();
const Answer = require('../models/Answer');
const User = require('../models/User');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// POST /api/answers/:doubtId — add answer to a doubt (auth required)
router.post('/:doubtId', auth, upload.array('attachments', 5), async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ message: 'Content required' });

    const attachments = req.files ? req.files.map(file => ({
      fileType: file.mimetype.startsWith('image/') ? 'image' : 'raw',
      url: file.path,
      public_id: file.filename,
      name: file.originalname
    })) : [];

    // Parse links if provided
    if (req.body.links) {
      let linksArr = [];
      try {
        linksArr = JSON.parse(req.body.links);
      } catch (e) {
        if (typeof req.body.links === 'string') linksArr = [req.body.links];
      }
      linksArr.forEach(link => {
        if (link.trim()) {
           attachments.push({
             fileType: 'link',
             url: link.trim(),
             name: link.trim()
           });
        }
      });
    }

    const answer = await Answer.create({
      content,
      attachments,
      doubtId: req.params.doubtId,
      userId: req.user.id
    });

    // Removed manual points update to adhere to dynamic aggregation

    await answer.populate('userId', 'name');
    res.status(201).json(answer);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/answers/:doubtId — get all answers for a doubt
router.get('/:doubtId', async (req, res) => {
  try {
    const answers = await Answer.find({ doubtId: req.params.doubtId })
      .populate('userId', 'name')
      .sort({ createdAt: 1 });
    res.json(answers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
