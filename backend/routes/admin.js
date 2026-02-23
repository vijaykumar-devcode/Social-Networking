const express = require('express');
const router = express.Router();
const { protect, requireRole } = require('../middleware/auth');
const { getStats, adminGetUsers, verifyUser, adminDeletePost } = require('../controllers/adminController');

router.use(protect);
router.use(requireRole('Admin', 'Moderator'));

router.get('/stats', getStats);
router.get('/users', adminGetUsers);
router.put('/users/:id/verify', verifyUser);
router.delete('/posts/:id', adminDeletePost);

module.exports = router;
