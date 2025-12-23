const express = require('express');
const router = express.Router();
const authController = require('../../controllers/admin/authController');

// 管理员登录路由
router.post('/login', authController.login);

// 获取当前登录管理员信息路由
router.get('/me', authController.getCurrentAdmin);

module.exports = router;
