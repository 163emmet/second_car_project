const express = require('express');
const router = express.Router();
const { User } = require('../../models');
const { authMiddleware } = require('../middleware/auth');
const { successResponse, errorResponse } = require('../../utils/helper');

// 获取用户信息
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // 查询用户
    const user = await User.findByPk(userId, {
      attributes: [
        'id', 'phone', 'nickname', 'avatar', 'gender', 
        'real_name', 'birthday', 'address'
      ]
    });
    
    if (!user) {
      return errorResponse(res, -102, '用户不存在');
    }
    
    // 处理生日格式，只返回年月日
    const userData = user.toJSON();
    if (userData.birthday) {
      userData.birthday = userData.birthday.toISOString().split('T')[0];
    }
    
    return successResponse(res, userData, 'success');
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return errorResponse(res, -1, '获取用户信息失败');
  }
});

// 更新用户信息
router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // 查询用户
    const user = await User.findByPk(userId);
    
    if (!user) {
      return errorResponse(res, -102, '用户不存在');
    }
    
    // 可更新的字段
    const updateFields = ['nickname', 'avatar', 'real_name', 'gender', 'birthday', 'address'];
    const updates = req.body;
    
    // 准备更新数据
    const updateData = {};
    updateFields.forEach(field => {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    });
    
    // 验证特殊字段
    if (updateData.gender !== undefined) {
      if (![0, 1, 2].includes(updateData.gender)) {
        return errorResponse(res, -2, '性别参数错误');
      }
    }
    
    // 如果没有需要更新的字段
    if (Object.keys(updateData).length === 0) {
      return successResponse(res, null, '没有需要更新的内容');
    }
    
    // 更新用户信息
    await user.update(updateData);
    
    // 返回更新后的用户信息
    const updatedUser = await User.findByPk(userId, {
      attributes: [
        'id', 'phone', 'nickname', 'avatar', 'real_name', 'gender', 'birthday', 'address'
      ]
    });
    
    // 处理生日格式，只返回年月日
    const userData = updatedUser.toJSON();
    if (userData.birthday) {
      userData.birthday = userData.birthday.toISOString().split('T')[0];
    }
    
    return successResponse(res, userData, '更新成功');
  } catch (error) {
    console.error('更新用户信息失败:', error);
    return errorResponse(res, -1, '更新用户信息失败');
  }
});

// 完善实名认证信息
router.post('/verify', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { real_name, id_card } = req.body;
    
    // 参数校验
    if (!real_name || !id_card) {
      return errorResponse(res, -2, '请填写完整的实名认证信息');
    }
    
    // 查询用户
    const user = await User.findByPk(userId);
    
    if (!user) {
      return errorResponse(res, -102, '用户不存在');
    }
    
    // 更新实名信息
    await user.update({
      real_name,
      id_card,
      verify_status: 1 // 待审核
    });
    
    return successResponse(res, null, '提交成功，请等待审核');
  } catch (error) {
    console.error('实名认证失败:', error);
    return errorResponse(res, -1, '实名认证失败，请重试');
  }
});

// 更新驾驶证信息
router.post('/license', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { driving_license, driving_years } = req.body;
    
    // 参数校验
    if (!driving_license || driving_years === undefined) {
      return errorResponse(res, -2, '请填写完整的驾驶证信息');
    }
    
    // 查询用户
    const user = await User.findByPk(userId);
    
    if (!user) {
      return errorResponse(res, -102, '用户不存在');
    }
    
    // 更新驾驶证信息
    await user.update({
      driving_license,
      driving_years
    });
    
    return successResponse(res, null, '更新成功');
  } catch (error) {
    console.error('更新驾驶证信息失败:', error);
    return errorResponse(res, -1, '更新驾驶证信息失败，请重试');
  }
});

// 绑定/更换手机号
router.post('/phone/bind', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { phone, verification_code } = req.body;
    
    // 参数校验
    if (!phone || !verification_code) {
      return errorResponse(res, -2, '请提供手机号和验证码');
    }
    
    // 查询用户
    const user = await User.findByPk(userId);
    
    if (!user) {
      return errorResponse(res, -102, '用户不存在');
    }
    
    // TODO: 验证验证码（实际项目中应该对接短信服务）
    if (verification_code !== '123456') {
      return errorResponse(res, -3, '验证码错误');
    }
    
    // 更新手机号
    await user.update({
      phone
    });
    
    return successResponse(res, null, '手机号绑定成功');
  } catch (error) {
    console.error('绑定手机号失败:', error);
    return errorResponse(res, -1, '绑定手机号失败，请重试');
  }
});

// 获取登录设备列表
router.get('/devices', authMiddleware, async (req, res) => {
  try {
    // 模拟设备列表数据
    const devices = [
      {
        id: '1',
        device_name: '当前设备',
        device_type: 'iPhone 13',
        last_login_time: new Date().toISOString(),
        last_login_location: '本地',
        is_current: true
      }
    ];
    
    return successResponse(res, devices, '获取成功');
  } catch (error) {
    console.error('获取设备列表失败:', error);
    return errorResponse(res, -1, '获取设备列表失败，请重试');
  }
});

// 账号注销
router.delete('/account', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    
    // 查询用户
    const user = await User.findByPk(userId);
    
    if (!user) {
      return errorResponse(res, -102, '用户不存在');
    }
    
    // 软删除用户（标记为已删除状态）
    await user.update({
      status: 0
    });
    
    return successResponse(res, null, '账号注销成功');
  } catch (error) {
    console.error('账号注销失败:', error);
    return errorResponse(res, -1, '账号注销失败，请重试');
  }
});

module.exports = router;