const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET /api/posts — get all posts, sorted by pinned first, then latest
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'name isAdmin')
      .sort({ isPinned: -1, createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/create — create a new post/poll/announcement
router.post('/create', auth, upload.array('attachments', 5), async (req, res) => {
  try {
    const { type, content, isPinned } = req.body;
    let pollOptions = [];

    // Parse pollOptions if it's a poll
    if (type === 'poll' && req.body.pollOptions) {
      try {
        const parsed = JSON.parse(req.body.pollOptions);
        if (Array.isArray(parsed)) {
          pollOptions = parsed.map(opt => ({ text: opt, votes: 0, voters: [] }));
        }
      } catch (e) {
        return res.status(400).json({ message: 'Invalid poll options format' });
      }
      if (pollOptions.length < 2) {
        return res.status(400).json({ message: 'Poll must have at least 2 options' });
      }
    }

    // Process attachments
    const attachments = req.files ? req.files.map(file => ({
      fileType: file.mimetype.startsWith('image/') ? 'image' : 'pdf',
      url: file.path,
      public_id: file.filename,
      name: file.originalname
    })) : [];

    // Announcements restriction
    const pinned = isPinned === 'true' || isPinned === true;
    if (type === 'announcement' && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Only admins can make announcements' });
    }

    const post = await Post.create({
      type,
      author: req.user.id,
      content,
      attachments,
      pollOptions,
      isPinned: type === 'announcement' ? pinned : false
    });

    await post.populate('author', 'name isAdmin');
    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/posts/vote/:id — vote on a poll
router.post('/vote/:id', auth, async (req, res) => {
  try {
    const { optionIndex } = req.body;
    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).json({ message: 'Post not found' });
    if (post.type !== 'poll') return res.status(400).json({ message: 'Not a poll' });

    // Check if user already voted
    let alreadyVoted = false;
    post.pollOptions.forEach(opt => {
      if (opt.voters.includes(req.user.id)) alreadyVoted = true;
    });

    if (alreadyVoted) {
      return res.status(400).json({ message: 'You have already voted on this poll' });
    }

    if (optionIndex < 0 || optionIndex >= post.pollOptions.length) {
      return res.status(400).json({ message: 'Invalid vote option' });
    }

    post.pollOptions[optionIndex].votes += 1;
    post.pollOptions[optionIndex].voters.push(req.user.id);
    await post.save();

    res.json(post);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
