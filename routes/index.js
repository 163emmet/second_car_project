const express = require('express');
const router = express.Router();

// 导入认证中间件
const authenticateToken = require('../middleware/authMiddleware');

// 加载管理系统路由
const adminRoutes = require('./admin');
router.use('/admin', authenticateToken, adminRoutes);

// 加载小程序路由
const wechatRoutes = require('./wechat');
router.use('/wechat', wechatRoutes);

// 加载公共路由
const commonRoutes = require('./common');
router.use('/common', commonRoutes);

module.exports = router;
