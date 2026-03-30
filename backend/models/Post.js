const mongoose = require('mongoose');

const OptionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  votes: { type: Number, default: 0 },
  voters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { _id: false });

const PostSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['post', 'poll', 'announcement'], 
    required: true,
    default: 'post'
  },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String },
  attachments: [{
    url: { type: String },
    public_id: { type: String },
    fileType: { type: String }, // 'image', 'pdf', 'link' etc.
    name: { type: String }
  }],
  pollOptions: [OptionSchema],
  isPinned: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Post', PostSchema);
