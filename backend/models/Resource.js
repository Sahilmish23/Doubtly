const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  subject: { type: String, required: true, trim: true },
  type: { type: String, enum: ['pyq', 'notes'], required: true },
  semester: { type: Number, enum: [1, 2, 3, 4, 5, 6, 7, 8] },
  year: { type: Number },
  file: {
    url: { type: String, required: true },
    public_id: { type: String, required: true },
    mimetype: { type: String },
    size: { type: Number, required: true } // in bytes
  },
  downloads: { type: Number, default: 0 },
  downloadedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Resource', ResourceSchema);
