const User = require('../models/User');

// 获取所有用户
const getAllUsers = async (req, res) => {
  try {
    const users = await User.getAllUsers();
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取用户列表失败', error: error.message });
  }
};

// 获取单个用户
const getUserById = async (req, res) => {
  try {
    const user = await User.getUserById(req.params.id);
    if (user) {
      res.json({ success: true, data: user });
    } else {
      res.status(404).json({ success: false, message: '用户不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '获取用户失败', error: error.message });
  }
};

// 创建用户
const createUser = async (req, res) => {
  try {
    const newUser = await User.createUser(req.body);
    res.status(201).json({ success: true, message: '创建用户成功', data: newUser });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建用户失败', error: error.message });
  }
};

// 更新用户
const updateUser = async (req, res) => {
  try {
    const updatedUser = await User.updateUser(req.params.id, req.body);
    if (updatedUser) {
      res.json({ success: true, message: '更新用户成功', data: updatedUser });
    } else {
      res.status(404).json({ success: false, message: '用户不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '更新用户失败', error: error.message });
  }
};

// 删除用户
const deleteUser = async (req, res) => {
  try {
    const result = await User.deleteUser(req.params.id);
    if (result) {
      res.json({ success: true, message: '删除用户成功' });
    } else {
      res.status(404).json({ success: false, message: '用户不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '删除用户失败', error: error.message });
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};