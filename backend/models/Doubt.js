const mongoose = require('mongoose');

const DoubtSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  attachments: [{
    fileType: { type: String }, // 'image' or 'raw' (like pdf)
    url: { type: String },
    public_id: { type: String },
    name: { type: String }
  }],
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Doubt', DoubtSchema);
