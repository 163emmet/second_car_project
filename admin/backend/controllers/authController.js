const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// 生成JWT令牌
const generateToken = (admin) => {
  return jwt.sign(
    { id: admin.id, username: admin.username, email: admin.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' } // 令牌有效期使用环境变量配置，默认24小时
  );
};

// 管理员注册
const registerAdmin = async (req, res) => {
  try {
    const { username, password, email } = req.body;
    
    // 检查用户名是否已存在
    const existingAdmin = await Admin.getAdminByUsername(username);
    if (existingAdmin) {
      return res.status(400).json({ message: '用户名已存在' });
    }

    // 创建新管理员
    const newAdmin = await Admin.createAdmin({ username, password, email });
    
    // 生成令牌
    const token = generateToken(newAdmin);

    // 返回新管理员信息和令牌
    res.status(201).json({
      message: '管理员注册成功',
      admin: newAdmin,
      token
    });
  } catch (error) {
    console.error('注册管理员错误:', error);
    res.status(500).json({ message: '注册管理员失败', error: error.message });
  }
};

// 管理员登录
const loginAdmin = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 验证管理员凭据
    const admin = await Admin.verifyPassword(username, password);
    if (!admin) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }
    
    // 生成令牌
    const token = generateToken(admin);

    // 返回管理员信息和令牌
    res.status(200).json({
      message: '登录成功',
      admin,
      token
    });
  } catch (error) {
    console.error('管理员登录错误:', error);
    res.status(500).json({ message: '登录失败', error: error.message });
  }
};

// 获取当前登录管理员信息
const getCurrentAdmin = async (req, res) => {
  try {
    // 从请求对象中获取管理员信息（由认证中间件设置）
    const admin = await Admin.getAdminById(req.admin.id);
    if (!admin) {
      return res.status(404).json({ message: '管理员不存在' });
    }
    
    // 移除密码字段
    const { password, ...adminWithoutPassword } = admin;
    
    res.status(200).json(adminWithoutPassword);
  } catch (error) {
    console.error('获取管理员信息错误:', error);
    res.status(500).json({ message: '获取管理员信息失败', error: error.message });
  }
};

module.exports = {
  registerAdmin,
  loginAdmin,
  getCurrentAdmin
};