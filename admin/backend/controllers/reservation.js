const Reservation = require('../models/Reservation');

// 获取所有预约
const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.getAllReservations();
    res.json({ success: true, data: reservations });
  } catch (error) {
    console.error('获取预约失败:', error);
    res.status(500).json({ success: false, message: '获取预约失败' });
  }
};

// 根据ID获取预约
const getReservationById = async (req, res) => {
  try {
    const { id } = req.params;
    const reservation = await Reservation.getReservationById(id);
    if (!reservation) {
      return res.status(404).json({ success: false, message: '预约不存在' });
    }
    res.json({ success: true, data: reservation });
  } catch (error) {
    console.error('获取预约失败:', error);
    res.status(500).json({ success: false, message: '获取预约失败' });
  }
};

// 更新预约状态
const updateReservationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const success = await Reservation.updateReservationStatus(id, status);
    if (!success) {
      return res.status(404).json({ success: false, message: '预约不存在' });
    }
    res.json({ success: true, message: '更新预约状态成功' });
  } catch (error) {
    console.error('更新预约状态失败:', error);
    res.status(500).json({ success: false, message: '更新预约状态失败' });
  }
};

// 删除预约
const deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const success = await Reservation.deleteReservation(id);
    if (!success) {
      return res.status(404).json({ success: false, message: '预约不存在' });
    }
    res.json({ success: true, message: '删除预约成功' });
  } catch (error) {
    console.error('删除预约失败:', error);
    res.status(500).json({ success: false, message: '删除预约失败' });
  }
};

module.exports = {
  getAllReservations,
  getReservationById,
  updateReservationStatus,
  deleteReservation
};