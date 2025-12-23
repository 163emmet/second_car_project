const express = require('express');
const router = express.Router();

// 认证路由
const authRoutes = require('./auth');
router.use('/auth', authRoutes);

// 注册路由
const registerRoutes = require('./register');
router.use('/register', registerRoutes);

// 用户路由
const userRoutes = require('./user');
router.use('/user', userRoutes);

// 车辆路由
const carRoutes = require('./car');
router.use('/cars', carRoutes);

// 收藏路由
const favoriteRoutes = require('./favorite');
router.use('/favorites', favoriteRoutes);

// 预约路由
const reservationRoutes = require('./reservation');
router.use('/reservations', reservationRoutes);

// 聊天路由
const chatRoutes = require('./chat');
router.use('/chats', chatRoutes);

// 文件上传路由
const uploadRoutes = require('./upload');
router.use('/upload', uploadRoutes);

// 图片识别路由
const recognizeRoutes = require('./recognize');
router.use('/recognize', recognizeRoutes);

// 订单路由
const orderRoutes = require('./order');
router.use('/order', orderRoutes);

module.exports = router;