const { Admin } = require('../../models');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');

dotenv.config();

// 管理员登录
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 参数校验
    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码不能为空' });
    }

    // 查找管理员
    const admin = await Admin.findOne({ where: { username } });
    if (!admin) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    // 验证密码
    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    // 生成JWT令牌
    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    // 返回不包含密码的管理员信息和令牌
    const { password: _, ...adminWithoutPassword } = admin.dataValues;
    res.json({
      success: true,
      message: '登录成功',
      data: {
        admin: adminWithoutPassword,
        token
      }
    });
  } catch (error) {
    console.error('管理员登录失败:', error);
    res.status(500).json({ message: '登录失败，请重试' });
  }
};

// 获取当前登录管理员信息
const getCurrentAdmin = async (req, res) => {
  try {
    // 从请求头获取管理员ID
    const adminId = req.user.id;

    // 查找管理员
    const admin = await Admin.findByPk(adminId);
    if (!admin) {
      return res.status(404).json({ message: '管理员不存在' });
    }

    // 返回不包含密码的管理员信息
    const { password: _, ...adminWithoutPassword } = admin.dataValues;
    res.json({
      success: true,
      data: adminWithoutPassword
    });
  } catch (error) {
    console.error('获取管理员信息失败:', error);
    res.status(500).json({ message: '获取管理员信息失败' });
  }
};

module.exports = {
  login,
  getCurrentAdmin
};
