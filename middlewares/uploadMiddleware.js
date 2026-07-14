const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'lms-uploads',
    allowed_formats: ['jpg', 'png', 'jpeg', 'pdf', 'docx', 'zip'],
    resource_type: 'auto', // images, pdf, docs sab handle karega
  },
});

const upload = multer({ storage });

module.exports = upload;