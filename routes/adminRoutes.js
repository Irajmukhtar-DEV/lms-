const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, deleteUser, updateUserRole } = require('../controllers/adminController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/stats', protect, authorize('admin'), getDashboardStats);
router.get('/users', protect, authorize('admin'), getAllUsers);
router.delete('/users/:id', protect, authorize('admin'), deleteUser);
router.put('/users/:id/role', protect, authorize('admin'), updateUserRole);

module.exports = router;