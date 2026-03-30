const express = require('express');
const router = express.Router();
const Doubt = require('../models/Doubt');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET /api/doubts — get all doubts (newest first)
router.get('/', async (req, res) => {
  try {
    const doubts = await Doubt.find()
      .populate('userId', 'name')
      .sort({ createdAt: -1 });
    res.json(doubts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/doubts/:id — get single doubt
router.get('/:id', async (req, res) => {
  try {
    const doubt = await Doubt.findById(req.params.id).populate('userId', 'name');
    if (!doubt) return res.status(404).json({ message: 'Doubt not found' });
    res.json(doubt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/doubts — create doubt (auth required)
router.post('/', auth, upload.array('attachments', 5), async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !description)
      return res.status(400).json({ message: 'Title and description required' });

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

    const doubt = await Doubt.create({ 
      title, 
      description, 
      attachments,
      userId: req.user.id 
    });
    
    await doubt.populate('userId', 'name');
    res.status(201).json(doubt);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
