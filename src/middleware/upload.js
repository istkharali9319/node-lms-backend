const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const imageStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'learnsphere/images', allowed_formats: ['jpg', 'jpeg', 'png', 'webp'] },
});

const videoStorage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'learnsphere/videos', resource_type: 'video', allowed_formats: ['mp4', 'mov', 'avi'] },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image and video files are allowed'), false);
  }
};

exports.uploadImage = multer({ storage: imageStorage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });
exports.uploadVideo = multer({ storage: videoStorage, fileFilter, limits: { fileSize: 500 * 1024 * 1024 } });
