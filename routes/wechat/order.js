const express = require('express');
const router = express.Router();
const { Order, Car, User } = require('../../models');
const { Op } = require('sequelize');
const { authMiddleware } = require('../middleware/auth');
const { successResponse, errorResponse, handlePagination, generateOrderNo } = require('../../utils/helper');

// 获取订单列表
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, page_size = 10 } = req.query;
    
    // 构建查询条件
    const where = { user_id: userId };
    if (status) {
      // 将状态key转换为实际的数据库状态值
      const statusMap = {
        'waiting_payment': 'pending',
        'paid': 'paid',
        'completed': 'completed',
        'cancelled': 'cancelled'
      };
      where.status = statusMap[status] || status;
    }
    
    // 获取分页参数
    const { offset, limit } = handlePagination(page, page_size);
    
    // 查询订单列表
    const { count, rows: orders } = await Order.findAndCountAll({
      where,
      include: [{
        model: Car,
        as: 'car',
        attributes: ['id', 'name', 'brand', 'series', 'price', 'main_image']
      }],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });
    
    // 格式化数据
    const formattedList = orders.map(order => {
      // 创建一个包含所有必要字段的对象
      const formattedOrder = {
        id: order.id,
        order_no: order.order_no,
        car_id: order.car_id,
        car_name: '未知车辆',
        car_image: '',
        car_brand: '',
        car_series: '',
        price: order.price,
        status: getOrderStatusKey(order.status),
        status_text: getOrderStatusText(order.status),
        created_at: order.created_at,
        updated_at: order.updated_at,
        payment_time: order.payment_time,
        completion_time: order.completion_time
      };

      // 如果有车辆数据，覆盖默认值
      if (order.car) {
        formattedOrder.car_name = order.car.name || '未知车辆';
        formattedOrder.car_image = order.car.main_image || '';
        formattedOrder.car_brand = order.car.brand || '';
        formattedOrder.car_series = order.car.series || '';
      }

      return formattedOrder;
    });
    
    return successResponse(res, {
      list: formattedList,
      total: count,
      page: Number(page),
      page_size: Number(page_size)
    }, 'success');
  } catch (error) {
    console.error('获取订单列表失败:', error);
    return errorResponse(res, -1, '获取订单列表失败');
  }
});

// 创建订单
router.post('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { car_id } = req.body;
    
    if (!car_id) {
      return errorResponse(res, -2, '缺少必要参数');
    }
    
    // 查询用户信息
    const user = await User.findByPk(userId);
    if (!user) {
      return errorResponse(res, -101, '用户不存在');
    }
    
    // 检查车辆是否存在且状态正常
    const car = await Car.findByPk(Number(car_id));
    if (!car || car.status !== 1) {
      return errorResponse(res, -102, '车辆不存在或已下架');
    }
    
    // 生成订单号
    const orderNo = generateOrderNo();
    
    // 创建订单
    const order = await Order.create({
      order_no: orderNo,
      user_id: userId,
      car_id: Number(car_id),
      price: car.price,
      status: 'pending', // 待支付
      contact_name: user.real_name || user.nickname || '用户',
      contact_phone: user.phone
    });
    
    // 查询完整信息用于返回
    const fullOrder = await Order.findByPk(order.id, {
      include: [{ model: Car, as: 'car' }]
    });
    
    const resultData = {
      id: fullOrder.id,
      order_no: fullOrder.order_no,
      car_id: fullOrder.car_id,
      car_name: fullOrder.car?.name || '',
      car_image: fullOrder.car?.main_image || '',
      car_brand: fullOrder.car?.brand || '',
      car_series: fullOrder.car?.series || '',
      price: fullOrder.price,
      status: getOrderStatusKey(fullOrder.status),
      status_text: getOrderStatusText(fullOrder.status),
      created_at: fullOrder.created_at,
      updated_at: fullOrder.updated_at
    };
    
    return successResponse(res, resultData, '创建订单成功');
  } catch (error) {
    console.error('创建订单失败:', error);
    return errorResponse(res, -1, '创建订单失败');
  }
});

// 取消订单
router.put('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    // 查找订单
    const order = await Order.findOne({
      where: { id: Number(id), user_id: userId },
      include: [{ model: Car, as: 'car' }]
    });
    
    if (!order) {
      return errorResponse(res, -103, '订单不存在');
    }
    
    // 检查状态是否允许取消
    if (order.status !== 1) { // 1-待支付
      return errorResponse(res, -104, '该订单状态不允许取消');
    }
    
    // 更新订单状态
    await order.update({
      status: 5, // 已取消
      updated_at: new Date(),
      cancellation_reason: req.body.reason || '用户主动取消'
    });
    
    const resultData = {
      id: order.id,
      order_no: order.order_no,
      car_id: order.car_id,
      car_name: order.car?.name || '',
      car_image: order.car?.main_image || '',
      car_brand: order.car?.brand || '',
      car_series: order.car?.series || '',
      price: order.price,
      status: getOrderStatusKey(order.status),
      status_text: getOrderStatusText(order.status),
      created_at: order.created_at,
      updated_at: order.updated_at
    };
    
    return successResponse(res, resultData, '取消订单成功');
  } catch (error) {
    console.error('取消订单失败:', error);
    return errorResponse(res, -1, '取消订单失败');
  }
});

// 获取订单详情
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    // 查找订单
    const order = await Order.findOne({
      where: { id: Number(id), user_id: userId },
      include: [{
        model: Car,
        as: 'car',
        attributes: ['id', 'name', 'brand', 'series', 'price', 'description', 'main_image']
      }]
    });
    
    if (!order) {
      return errorResponse(res, -103, '订单不存在');
    }
    
    // 格式化数据
    const orderData = {
      id: order.id,
      order_no: order.order_no,
      car_id: order.car_id,
      car: {
        id: order.car?.id || 0,
        name: order.car?.name || '',
        brand: order.car?.brand || '',
        series: order.car?.series || '',
        price: order.car?.price || 0,
        description: order.car?.description || '',
        image: order.car?.main_image || ''
      },
      price: order.price,
      payment_amount: order.payment_amount,
      status: getOrderStatusKey(order.status),
      status_text: getOrderStatusText(order.status),
      contact_name: order.contact_name,
      contact_phone: order.contact_phone,
      created_at: order.created_at,
      updated_at: order.updated_at,
      payment_time: order.payment_time,
      delivery_time: order.delivery_time,
      completion_time: order.completion_time,
      cancellation_reason: order.cancellation_reason
    };
    
    return successResponse(res, orderData, '获取成功');
  } catch (error) {
    console.error('获取订单详情失败:', error);
    return errorResponse(res, -1, '获取订单详情失败');
  }
  });

// 模拟支付接口
router.post('/:id/pay', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    // 查找订单
    const order = await Order.findOne({
      where: { id: Number(id), user_id: userId }
    });
    
    if (!order) {
      return errorResponse(res, -103, '订单不存在');
    }
    
    // 检查状态
    if (order.status !== 1) { // 1-待支付
      return errorResponse(res, -105, '该订单状态不允许支付');
    }
    
    // 更新订单状态为已支付
    await order.update({
      status: 2, // 已支付
      payment_time: new Date(),
      updated_at: new Date()
    });
    
    return successResponse(res, {
      order_id: order.id,
      order_no: order.order_no,
      payment_status: 'success'
    }, '支付成功');
  } catch (error) {
    console.error('支付订单失败:', error);
    return errorResponse(res, -1, '支付订单失败');
  }
});

// 辅助函数：获取订单状态键名
function getOrderStatusKey(status) {
  const statusMap = {
    'pending': 'waiting_payment',
    'paid': 'paid',
    'completed': 'completed',
    'cancelled': 'cancelled'
  };
  return statusMap[status] || 'unknown';
}

// 辅助函数：获取订单状态文本
function getOrderStatusText(status) {
  const statusMap = {
    'pending': '待支付',
    'paid': '已支付',
    'completed': '已完成',
    'cancelled': '已取消'
  };
  return statusMap[status] || '未知状态';
}

module.exports = router;