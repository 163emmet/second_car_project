const express = require('express');
const router = express.Router();
const { User } = require('../../models');
const { 
  hashPassword, 
  generateToken, 
  successResponse, 
  errorResponse,
  validatePhone 
} = require('../../utils/helper');

// 模拟验证码存储
const verifyCodes = new Map();

// 发送验证码
router.post('/code', async (req, res) => {
  try {
    const { phone } = req.body;
    
    // 参数校验
    if (!phone) {
      return errorResponse(res, -2, '请提供手机号');
    }
    
    if (!validatePhone(phone)) {
      return errorResponse(res, -2, '手机号格式不正确');
    }
    
    // 生成6位验证码
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // 存储验证码（有效期5分钟）
    const expirationTime = Date.now() + 5 * 60 * 1000;
    verifyCodes.set(phone, { code, expirationTime });
    
    // TODO: 对接短信服务，实际发送验证码
    // 在开发环境中，我们可以将验证码输出到控制台
    console.log(`向手机号 ${phone} 发送验证码: ${code}`);
    
    return successResponse(res, null, '验证码发送成功');
  } catch (error) {
    console.error('发送验证码失败:', error);
    return errorResponse(res, -1, '发送验证码失败，请重试');
  }
});

// 用户注册
router.post('/', async (req, res) => {
  try {
    const { phone, verifyCode, password } = req.body;
    
    // 参数校验
    if (!phone || !verifyCode || !password) {
      return errorResponse(res, -2, '请填写完整的注册信息');
    }
    
    if (!validatePhone(phone)) {
      return errorResponse(res, -2, '手机号格式不正确');
    }
    
    // 验证密码长度
    if (password.length < 6 || password.length > 16) {
      return errorResponse(res, -2, '密码长度需为6-16位');
    }
    
    // 验证验证码
    const codeInfo = verifyCodes.get(phone);
    if (!codeInfo) {
      return errorResponse(res, -3, '验证码不存在或已过期');
    }
    
    if (Date.now() > codeInfo.expirationTime) {
      verifyCodes.delete(phone);
      return errorResponse(res, -3, '验证码已过期');
    }
    
    if (codeInfo.code !== verifyCode) {
      return errorResponse(res, -3, '验证码错误');
    }
    
    // 检查手机号是否已注册
    const existingUser = await User.findOne({ where: { phone } });
    if (existingUser) {
      return errorResponse(res, -103, '该手机号已注册');
    }
    
    // 加密密码
    const hashedPassword = await hashPassword(password);
    
    // 创建用户
    const user = await User.create({
      phone,
      password: hashedPassword,
      nickname: `用户${phone.slice(-4)}`, // 默认昵称
      last_login_at: new Date()
    });
    
    // 生成token
    const token = generateToken(user.id);
    
    // 清理验证码
    verifyCodes.delete(phone);
    
    return successResponse(res, {
      token,
      user: {
        id: user.id,
        phone: user.phone,
        nickname: user.nickname,
        avatar: user.avatar,
        gender: user.gender
      }
    }, '注册成功');
  } catch (error) {
    console.error('注册失败:', error);
    return errorResponse(res, -1, '注册失败，请重试');
  }
});

module.exports = router;