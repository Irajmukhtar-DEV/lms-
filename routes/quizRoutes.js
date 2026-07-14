const express = require('express');
const router = express.Router();
const {
  createQuiz,
  getQuizzesByCourse,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  attemptQuiz,
  getMyAttempts,
} = require('../controllers/quizController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.post('/', protect, authorize('instructor', 'admin'), createQuiz);
router.get('/attempts/my', protect, authorize('student'), getMyAttempts);
router.get('/course/:courseId', protect, getQuizzesByCourse);
router.get('/:id', protect, getQuizById);
router.put('/:id', protect, authorize('instructor', 'admin'), updateQuiz);
router.delete('/:id', protect, authorize('instructor', 'admin'), deleteQuiz);
router.post('/:id/attempt', protect, authorize('student'), attemptQuiz);

module.exports = router;