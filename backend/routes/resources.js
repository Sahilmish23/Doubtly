const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const auth = require('../middleware/auth');
const uploadResource = require('../middleware/uploadResource');

// POST /api/resources/upload
router.post('/upload', auth, uploadResource.single('file'), async (req, res) => {
  try {
    const { title, subject, type, semester, year } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: 'File is required.' });
    }
    
    if (!title || !subject || !type) {
      return res.status(400).json({ message: 'Title, subject, and type are required.' });
    }

    const fileData = {
      fileType: req.file.mimetype.startsWith('image/') ? 'image' : 'pdf',
      url: req.file.path,
      public_id: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size
    };

    const resource = await Resource.create({
      title,
      subject,
      type,
      semester: semester ? Number(semester) : undefined,
      year: year ? Number(year) : undefined,
      file: fileData,
      uploadedBy: req.user.id
    });

    await resource.populate('uploadedBy', 'name');
    res.status(201).json(resource);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/resources
router.get('/', async (req, res) => {
  try {
    const { type, subject, year, semester } = req.query;
    let match = {};

    if (type) match.type = type;
    if (subject) match.subject = { $regex: new RegExp(subject, 'i') };
    if (year) match.year = Number(year);
    if (semester) match.semester = Number(semester);

    const resources = await Resource.find(match)
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 });

    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/resources/download/:id (Authenticated)
router.get('/download/:id', auth, async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) return res.status(404).json({ message: 'Resource not found' });

    // Check if hasn't downloaded
    if (!resource.downloadedBy.includes(req.user.id)) {
      resource.downloadedBy.push(req.user.id);
      resource.downloads += 1;
      await resource.save();
    }

    // Return the URL for the frontend to securely trigger the window.open
    res.json({ redirectUrl: resource.file.url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
