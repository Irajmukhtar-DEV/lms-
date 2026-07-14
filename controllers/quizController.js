const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Course = require('../models/Course');

// @desc    Create quiz (Instructor only)
// @route   POST /api/quizzes
const createQuiz = async (req, res) => {
  try {
    const { title, course, questions, duration, totalMarks } = req.body;

    if (!title || !course || !questions || questions.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide title, course and questions' });
    }

    const courseExists = await Course.findById(course);
    if (!courseExists) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    if (courseExists.instructor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to add quiz to this course' });
    }

    const quiz = await Quiz.create({
      title,
      course,
      questions,
      duration,
      totalMarks,
      instructor: req.user.id,
    });

    res.status(201).json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all quizzes for a course
// @route   GET /api/quizzes/course/:courseId
const getQuizzesByCourse = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ course: req.params.courseId }).select('-questions.correctAnswer');
    res.status(200).json({ success: true, count: quizzes.length, quizzes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single quiz (for attempting - hides correct answers)
// @route   GET /api/quizzes/:id
const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).select('-questions.correctAnswer');
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }
    res.status(200).json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update quiz (Instructor only)
// @route   PUT /api/quizzes/:id
const updateQuiz = async (req, res) => {
  try {
    let quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (quiz.instructor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this quiz' });
    }

    quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({ success: true, quiz });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete quiz (Instructor only)
// @route   DELETE /api/quizzes/:id
const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    if (quiz.instructor.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this quiz' });
    }

    await quiz.deleteOne();
    res.status(200).json({ success: true, message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Submit quiz attempt (Student only) - Auto grading
// @route   POST /api/quizzes/:id/attempt
const attemptQuiz = async (req, res) => {
  try {
    const { answers } = req.body; // [{ questionId, selectedAnswer }]

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const alreadyAttempted = await QuizAttempt.findOne({
      quiz: req.params.id,
      student: req.user.id,
    });

    if (alreadyAttempted) {
      return res.status(400).json({ success: false, message: 'You have already attempted this quiz' });
    }

    // Auto-grading logic
    let score = 0;
    const marksPerQuestion = quiz.totalMarks / quiz.questions.length;

    answers.forEach((ans) => {
      const question = quiz.questions.id(ans.questionId);
      if (question && question.correctAnswer === ans.selectedAnswer) {
        score += marksPerQuestion;
      }
    });

    const attempt = await QuizAttempt.create({
      quiz: req.params.id,
      student: req.user.id,
      answers,
      score,
      totalMarks: quiz.totalMarks,
    });

    res.status(201).json({ success: true, attempt });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged-in student's quiz attempts
// @route   GET /api/quizzes/attempts/my
const getMyAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ student: req.user.id }).populate('quiz', 'title totalMarks');
    res.status(200).json({ success: true, count: attempts.length, attempts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createQuiz,
  getQuizzesByCourse,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  attemptQuiz,
  getMyAttempts,
};