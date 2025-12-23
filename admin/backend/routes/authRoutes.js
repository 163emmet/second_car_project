const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authenticateToken = require('../middleware/authMiddleware');

// 管理员注册（不需要认证）
router.post('/register', authController.registerAdmin);

// 管理员登录（不需要认证）
router.post('/login', authController.loginAdmin);

// 获取当前登录管理员信息（需要认证）
router.get('/current', authenticateToken, authController.getCurrentAdmin);

module.exports = router;