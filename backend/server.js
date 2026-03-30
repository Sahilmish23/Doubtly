const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/doubts', require('./routes/doubts'));
app.use('/api/answers', require('./routes/answers'));
app.use('/api/profile', require('./routes/profile'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/posts', require('./routes/posts'));
app.use('/api/community', require('./routes/community'));
app.use('/api/leaderboard', require('./routes/leaderboard').router);
app.use('/api/resources', require('./routes/resources'));
app.use('/api/blogs', require('./routes/blogs'));


// Health check
app.get('/', (req, res) => res.json({ message: 'Doubtly API running' }));

// Connect DB and start server
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });
