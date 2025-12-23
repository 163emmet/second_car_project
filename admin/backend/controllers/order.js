const Order = require('../models/Order');

// 获取所有订单
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.getAllOrders();
    res.json({ success: true, data: orders });
  } catch (error) {
    console.error('获取订单失败:', error);
    res.status(500).json({ success: false, message: '获取订单失败' });
  }
};

// 根据ID获取订单
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.getOrderById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    console.error('获取订单失败:', error);
    res.status(500).json({ success: false, message: '获取订单失败' });
  }
};

// 更新订单状态
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const success = await Order.updateOrderStatus(id, status);
    if (!success) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }
    res.json({ success: true, message: '更新订单状态成功' });
  } catch (error) {
    console.error('更新订单状态失败:', error);
    res.status(500).json({ success: false, message: '更新订单状态失败' });
  }
};

// 删除订单
const deleteOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const success = await Order.deleteOrder(id);
    if (!success) {
      return res.status(404).json({ success: false, message: '订单不存在' });
    }
    res.json({ success: true, message: '删除订单成功' });
  } catch (error) {
    console.error('删除订单失败:', error);
    res.status(500).json({ success: false, message: '删除订单失败' });
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  updateOrderStatus,
  deleteOrder
};