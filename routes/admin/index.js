const express = require('express');
const router = express.Router();

// 导入管理系统路由
const userRoutes = require('./userRoutes');
const vehicleRoutes = require('./vehicleRoutes');
const brandRoutes = require('./brandRoutes');
const modelRoutes = require('./modelRoutes');
const favoriteRoutes = require('./favorite');
const orderRoutes = require('./order');
const reservationRoutes = require('./reservation');

// 注册管理系统路由
router.use('/users', userRoutes);
router.use('/vehicles', vehicleRoutes);
router.use('/brands', brandRoutes);
router.use('/models', modelRoutes);
router.use('/favorites', favoriteRoutes);
router.use('/orders', orderRoutes);
router.use('/reservations', reservationRoutes);

module.exports = router;
