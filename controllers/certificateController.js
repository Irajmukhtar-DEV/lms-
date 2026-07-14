const Certificate = require('../models/Certificate');
const Course = require('../models/Course');
const crypto = require('crypto');

// @desc    Generate certificate (Student - after course completion)
// @route   POST /api/certificates
const generateCertificate = async (req, res) => {
  try {
    const { course } = req.body;

    const courseExists = await Course.findById(course);
    if (!courseExists) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (!courseExists.students.includes(req.user.id)) {
      return res.status(403).json({ success: false, message: 'You are not enrolled in this course' });
    }

    const alreadyIssued = await Certificate.findOne({ student: req.user.id, course });
    if (alreadyIssued) {
      return res.status(400).json({ success: false, message: 'Certificate already issued', certificate: alreadyIssued });
    }

    const certificateId = `CERT-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

    const certificate = await Certificate.create({
      student: req.user.id,
      course,
      certificateId,
    });

    res.status(201).json({ success: true, certificate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged-in student's certificates
// @route   GET /api/certificates/my
const getMyCertificates = async (req, res) => {
  try {
    const certificates = await Certificate.find({ student: req.user.id }).populate('course', 'title');
    res.status(200).json({ success: true, count: certificates.length, certificates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify a certificate (public)
// @route   GET /api/certificates/verify/:certificateId
const verifyCertificate = async (req, res) => {
  try {
    const certificate = await Certificate.findOne({ certificateId: req.params.certificateId })
      .populate('student', 'name')
      .populate('course', 'title');

    if (!certificate) {
      return res.status(404).json({ success: false, message: 'Certificate not found' });
    }

    res.status(200).json({ success: true, certificate });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { generateCertificate, getMyCertificates, verifyCertificate };