const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect, requireRole } = require('../middleware/auth');
const {
    getAllUsers, getSuggestions, getUserById, getUserByUsername,
    updateProfile, toggleFollow, getUserPosts, deleteUser, updateUserRole
} = require('../controllers/userController');

// Multer setup for avatar uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
    filename: (req, file, cb) => cb(null, `avatar-${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) cb(null, true);
        else cb(new Error('Only images are allowed.'));
    },
});

router.get('/', protect, getAllUsers);
router.get('/suggestions', protect, getSuggestions);
router.get('/username/:username', protect, getUserByUsername);
router.get('/:id', protect, getUserById);
router.put('/profile', protect, upload.single('avatar'), updateProfile);
router.post('/:id/follow', protect, toggleFollow);
router.get('/:id/posts', protect, getUserPosts);
router.delete('/:id', protect, requireRole('Admin'), deleteUser);
router.put('/:id/role', protect, requireRole('Admin'), updateUserRole);

module.exports = router;
