const express = require('express');
const router = express.Router();
const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

// Helper to calculate read time (~200 words per minute)
const calculateReadTime = (text) => {
  if (!text) return 1;
  const wordCount = text.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 200));
};

// POST /api/blogs - Create a new blog
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    
    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required' });
    }

    // Process comma separated tags or array
    let processedTags = [];
    if (typeof tags === 'string') {
      processedTags = tags.split(',').map(t => t.trim()).filter(t => t);
    } else if (Array.isArray(tags)) {
      processedTags = tags.map(t => t.trim()).filter(t => t);
    }

    const readTime = calculateReadTime(content);

    const blog = await Blog.create({
      title,
      content,
      tags: processedTags,
      readTime,
      author: req.user.id
    });

    await blog.populate('author', 'name');
    res.status(201).json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/blogs - List blogs (Paginated)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const total = await Blog.countDocuments();
    const blogs = await Blog.find()
      .populate('author', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      blogs,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalBlogs: total
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/blogs/:id - Get single blog
router.get('/:id', async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'name');
    
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/blogs/like/:id - Toggle like
router.post('/like/:id', auth, async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const isLiked = blog.likes.includes(req.user.id);
    if (isLiked) {
      // Unlike
      blog.likes.pull(req.user.id);
    } else {
      // Like
      blog.likes.push(req.user.id);
    }

    await blog.save();
    res.json({ likes: blog.likes });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/blogs/:id/comments - List comments for a blog
router.get('/:id/comments', async (req, res) => {
  try {
    const comments = await Comment.find({ blogId: req.params.id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/blogs/comment/:id - Add comment
router.post('/comment/:id', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text is required' });

    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const comment = await Comment.create({
      blogId: blog._id,
      user: req.user.id,
      text
    });

    // Increment parent blog comments count
    blog.commentsCount += 1;
    await blog.save();

    await comment.populate('user', 'name');
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
