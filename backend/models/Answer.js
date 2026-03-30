const mongoose = require('mongoose');

const AnswerSchema = new mongoose.Schema({
  content: { type: String, required: true },
  attachments: [{
    fileType: { type: String }, // 'image' or 'raw'
    url: { type: String },
    public_id: { type: String },
    name: { type: String }
  }],
  doubtId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doubt', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  upvotes: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Answer', AnswerSchema);
