const express = require('express');
const router = express.Router();
const { generateCertificate, getMyCertificates, verifyCertificate } = require('../controllers/certificateController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.post('/', protect, authorize('student'), generateCertificate);
router.get('/my', protect, authorize('student'), getMyCertificates);
router.get('/verify/:certificateId', verifyCertificate);

module.exports = router;