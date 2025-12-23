const express = require('express');
const router = express.Router();
const orderController = require('../controllers/order');
const authMiddleware = require('../middleware/authMiddleware');

// 获取所有订单
router.get('/', authMiddleware, orderController.getAllOrders);

// 根据ID获取订单
router.get('/:id', authMiddleware, orderController.getOrderById);

// 更新订单状态
router.put('/:id/status', authMiddleware, orderController.updateOrderStatus);

// 删除订单
router.delete('/:id', authMiddleware, orderController.deleteOrder);

module.exports = router;