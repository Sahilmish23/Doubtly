const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('cloudinary').v2;
require('dotenv').config();

// Re-uses existing cloudinary config natively provided by other modules assuming it is initialized.
// For safety, let's configure it again if it isn't strictly loaded in the app root order.
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    const isImage = file.mimetype.startsWith('image/');
    
    return {
      folder: 'doubtly/resources',
      resource_type: isImage ? 'image' : 'raw', // Support raw PDF upload dynamically
      format: isImage ? undefined : 'pdf',
      public_id: `${Date.now()}-res-${file.originalname.replace(/[^a-zA-Z0-9]/g, '_')}`,
    };
  },
});

const uploadResource = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit for resources
    files: 1, // Strictly exactly 1 file
  },
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp|pdf/;
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype) {
      return cb(null, true);
    }
    cb(new Error('Error: Resources must be images (jpeg, jpg, png, webp) or PDF documents!'));
  }
});

module.exports = uploadResource;
