const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const createNotification = require('../utils/createNotification');

// @desc    Submit assignment (Student only)
// @route   POST /api/submissions
const submitAssignment = async (req, res) => {
  try {
    const { assignment, submissionText } = req.body;

    if (!assignment) {
      return res.status(400).json({ success: false, message: 'Assignment ID is required' });
    }

    const assignmentExists = await Assignment.findById(assignment);
    if (!assignmentExists) {
      return res.status(404).json({ success: false, message: 'Assignment not found' });
    }

    const alreadySubmitted = await Submission.findOne({
      assignment,
      student: req.user.id,
    });

    if (alreadySubmitted) {
      return res.status(400).json({ success: false, message: 'You have already submitted this assignment' });
    }

    const submission = await Submission.create({
      assignment,
      student: req.user.id,
      submissionText,
      fileUrl: req.body.fileUrl || '', // Cloudinary integration ke baad yahan file url aayega
    });

    res.status(201).json({ success: true, submission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all submissions for an assignment (Instructor only)
// @route   GET /api/submissions/assignment/:assignmentId
const getSubmissionsByAssignment = async (req, res) => {
  try {
    const submissions = await Submission.find({ assignment: req.params.assignmentId })
      .populate('student', 'name email');

    res.status(200).json({ success: true, count: submissions.length, submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logged-in student's own submissions
// @route   GET /api/submissions/my
const getMySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ student: req.user.id })
      .populate('assignment', 'title dueDate');

    res.status(200).json({ success: true, count: submissions.length, submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Grade a submission (Instructor only)
// @route   PUT /api/submissions/:id/grade
const gradeSubmission = async (req, res) => {
  try {
    const { marksObtained, feedback } = req.body;

    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    submission.marksObtained = marksObtained;
    submission.feedback = feedback;
    submission.status = 'graded';

    await submission.save();

    await createNotification(
      submission.student,
      'Assignment Graded',
      `Your assignment submission has been graded. You scored ${marksObtained} marks.`,
      'grade'
    );

    res.status(200).json({ success: true, submission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  submitAssignment,
  getSubmissionsByAssignment,
  getMySubmissions,
  gradeSubmission,
};