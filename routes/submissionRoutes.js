const express = require('express');
const router = express.Router();
const {
  submitAssignment,
  getSubmissionsByAssignment,
  getMySubmissions,
  gradeSubmission,
} = require('../controllers/submissionController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.post('/', protect, authorize('student'), submitAssignment);
router.get('/my', protect, authorize('student'), getMySubmissions);
router.get('/assignment/:assignmentId', protect, authorize('instructor', 'admin'), getSubmissionsByAssignment);
router.put('/:id/grade', protect, authorize('instructor', 'admin'), gradeSubmission);

module.exports = router;