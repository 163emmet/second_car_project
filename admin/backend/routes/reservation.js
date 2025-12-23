const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservation');
const authMiddleware = require('../middleware/authMiddleware');

// 获取所有预约
router.get('/', authMiddleware, reservationController.getAllReservations);

// 根据ID获取预约
router.get('/:id', authMiddleware, reservationController.getReservationById);

// 更新预约状态
router.put('/:id/status', authMiddleware, reservationController.updateReservationStatus);

// 删除预约
router.delete('/:id', authMiddleware, reservationController.deleteReservation);

module.exports = router;