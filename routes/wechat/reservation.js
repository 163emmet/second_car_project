const express = require('express');
const router = express.Router();
const { Reservation, Car, User } = require('../../models');
const { Op } = require('sequelize');
const { authMiddleware } = require('../middleware/auth');
const { successResponse, errorResponse, handlePagination } = require('../../utils/helper');

// 辅助函数：获取预约状态信息
function getReservationStatusText(status) {
  const statusMap = {
    'pending': { key: 'pending', text: '待确认' },
    'confirmed': { key: 'confirmed', text: '已确认' },
    'completed': { key: 'completed', text: '已完成' },
    'cancelled': { key: 'cancelled', text: '已取消' }
  };
  return statusMap[status] || { key: 'unknown', text: '未知状态' };
}

// 获取预约列表
router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { status, page = 1, page_size = 10 } = req.query;
    
    // 构建查询条件
    const where = { user_id: userId };
    if (status) {
      // 直接使用状态字符串，不再转换为数字
      where.status = status;
    }
    
    // 获取分页参数
    const { offset, limit } = handlePagination(page, page_size);
    
    // 查询预约列表
    const { count, rows: reservations } = await Reservation.findAndCountAll({
      where,
      include: [{
        model: Car,
        as: 'car',  // 使用正确的别名
        attributes: ['id', 'name', 'brand', 'series', 'price', 'main_image']  // 使用正确的字段名
      }],
      order: [['created_at', 'DESC']],
      limit,
      offset
    });
    
    // 格式化数据
    const formattedList = reservations.map(reservation => ({
      id: reservation.id,
      user_id: reservation.user_id,
      car_id: reservation.car_id,
      name: reservation.name,
      phone: reservation.phone,
      reservation_time: reservation.reservation_time,
      status: getReservationStatusText(reservation.status).key,
      created_at: reservation.created_at,
      updated_at: reservation.updated_at,
      car_name: reservation.car?.name || '未知车辆',  // 使用正确的小写car
      car_image: reservation.car?.main_image || ''  // 使用正确的字段名
    }));
    
    return successResponse(res, {
      list: formattedList,
      total: count,
      page: Number(page),
      page_size: Number(page_size)
    }, 'success');
  } catch (error) {
    console.error('获取预约列表失败:', error);
    return errorResponse(res, -1, '获取预约列表失败');
  }
});

// 创建预约
router.post('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { car_id, name, phone, reservation_time } = req.body;
    
    // 参数校验
    if (!car_id || !name || !phone || !reservation_time) {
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
    
    // 检查是否有相同时间段的预约
    const hasConflict = await Reservation.findOne({
      where: {
        car_id: Number(car_id),
        reservation_time,
        status: { [Op.in]: [1, 2] } // 1-待确认，2-已确认
      }
    });
    
    if (hasConflict) {
      return errorResponse(res, -103, '该时间段已被预约');
    }
    
    // 创建预约
    const reservation = await Reservation.create({
      user_id: userId,
      car_id: Number(car_id),
      name,
      phone,
      reservation_time,
      status: 1 // 待确认
    });
    
    // 查询完整信息用于返回
    const fullReservation = await Reservation.findByPk(reservation.id, {
      include: [Car]
    });
    
    const resultData = {
      id: fullReservation.id,
      user_id: fullReservation.user_id,
      car_id: fullReservation.car_id,
      name: fullReservation.name,
      phone: fullReservation.phone,
      reservation_time: fullReservation.reservation_time,
      status: 'pending',
      created_at: fullReservation.created_at,
      updated_at: fullReservation.updated_at,
      car_name: fullReservation.Car?.name || '',
      car_image: fullReservation.Car?.image || ''
    };
    
    return successResponse(res, resultData, '预约成功');
  } catch (error) {
    console.error('创建预约失败:', error);
    return errorResponse(res, -1, '创建预约失败');
  }
});

// 取消预约
router.put('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    // 查找预约记录
    const reservation = await Reservation.findOne({
      where: { id: Number(id), user_id: userId },
      include: [Car]
    });
    
    if (!reservation) {
      return errorResponse(res, -102, '预约记录不存在');
    }
    
    if (reservation.status === 4) { // 4-已取消
      return errorResponse(res, -103, '预约已取消');
    }
    
    // 检查状态是否允许取消
    if (reservation.status === 3) { // 3-已完成
      return errorResponse(res, -104, '该预约已完成，无法取消');
    }
    
    // 更新状态
    await reservation.update({
      status: 4, // 已取消
      updated_at: new Date()
    });
    
    const resultData = {
      id: reservation.id,
      user_id: reservation.user_id,
      car_id: reservation.car_id,
      name: reservation.name,
      phone: reservation.phone,
      reservation_time: reservation.reservation_time,
      status: 'cancelled',
      created_at: reservation.created_at,
      updated_at: reservation.updated_at,
      car_name: reservation.Car?.name || '',
      car_image: reservation.Car?.image || ''
    };
    
    return successResponse(res, resultData, '取消预约成功');
  } catch (error) {
    console.error('取消预约失败:', error);
    return errorResponse(res, -1, '取消预约失败');
  }
});

// 获取预约详情
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    // 查询预约详情
    const reservation = await Reservation.findOne({
      where: { id: Number(id), user_id: userId },
      include: [{
        model: Car,
        attributes: ['id', 'name', 'brand', 'series', 'price', 'description', 'image']
      }]
    });
    
    if (!reservation) {
      return errorResponse(res, -102, '预约记录不存在');
    }
    
    // 格式化数据
    const reservationData = {
      id: reservation.id,
      user_id: reservation.user_id,
      car_id: reservation.car_id,
      name: reservation.name,
      phone: reservation.phone,
      reservation_time: reservation.reservation_time,
      status: getReservationStatusText(reservation.status).key,
      status_text: getReservationStatusText(reservation.status).text,
      created_at: reservation.created_at,
      updated_at: reservation.updated_at,
      car: {
        id: reservation.Car?.id || 0,
        name: reservation.Car?.name || '',
        brand: reservation.Car?.brand || '',
        series: reservation.Car?.series || '',
        price: reservation.Car?.price || 0,
        description: reservation.Car?.description || '',
        image: reservation.Car?.image || ''
      }
    };
    
    return successResponse(res, reservationData, '获取成功');
  } catch (error) {
    console.error('获取预约详情失败:', error);
    return errorResponse(res, -1, '获取预约详情失败');
  }
});



module.exports = router;