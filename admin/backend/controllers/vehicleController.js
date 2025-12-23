const Vehicle = require('../models/Vehicle');

// 获取所有车辆
const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.getAllVehicles();
    res.json({ success: true, data: vehicles });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取车辆列表失败', error: error.message });
  }
};

// 获取单个车辆
const getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.getVehicleById(req.params.id);
    if (vehicle) {
      res.json({ success: true, data: vehicle });
    } else {
      res.status(404).json({ success: false, message: '车辆不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '获取车辆失败', error: error.message });
  }
};

// 创建车辆
const createVehicle = async (req, res) => {
  try {
    const newVehicle = await Vehicle.createVehicle(req.body);
    res.status(201).json({ success: true, message: '创建车辆成功', data: newVehicle });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建车辆失败', error: error.message });
  }
};

// 更新车辆
const updateVehicle = async (req, res) => {
  try {
    const updatedVehicle = await Vehicle.updateVehicle(req.params.id, req.body);
    if (updatedVehicle) {
      res.json({ success: true, message: '更新车辆成功', data: updatedVehicle });
    } else {
      res.status(404).json({ success: false, message: '车辆不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '更新车辆失败', error: error.message });
  }
};

// 删除车辆
const deleteVehicle = async (req, res) => {
  try {
    const result = await Vehicle.deleteVehicle(req.params.id);
    if (result) {
      res.json({ success: true, message: '删除车辆成功' });
    } else {
      res.status(404).json({ success: false, message: '车辆不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '删除车辆失败', error: error.message });
  }
};

module.exports = {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
};