const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs-extra');

// 密码加密
exports.hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

// 密码验证
exports.comparePassword = async (password, hashedPassword) => {
  // 处理hashedPassword为null或空的情况
  if (!hashedPassword) {
    return false;
  }
  return await bcrypt.compare(password, hashedPassword);
};

// 生成JWT token
exports.generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
};

// 成功响应
exports.successResponse = (res, data = null, message = 'success') => {
  return res.json({
    code: 0,
    message,
    data
  });
};

// 错误响应
exports.errorResponse = (res, code = -1, message = '操作失败') => {
  return res.json({
    code,
    message
  });
};

// 分页参数处理
exports.getPaginationParams = (query) => {
  const page = parseInt(query.page, 10) || 1;
  const pageSize = parseInt(query.page_size, 10) || 10;
  const offset = (page - 1) * pageSize;
  
  return { page, pageSize, offset };
};

// 处理分页参数（兼容car.js中的调用）
exports.handlePagination = (page = 1, limit = 10) => {
  page = parseInt(page, 10) || 1;
  limit = parseInt(limit, 10) || 10;
  const offset = (page - 1) * limit;
  
  return { offset, limit };
};

// 生成订单号
exports.generateOrderNo = () => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
  return `ORD${timestamp}${random}`;
};

// 生成会话ID
exports.generateSessionId = (userId, carId) => {
  return `session_${userId}_${carId}_${Date.now()}`;
};

// 创建目录
exports.ensureDirectory = (dirPath) => {
  fs.ensureDirSync(dirPath);
};

// 删除文件
exports.deleteFile = async (filePath) => {
  try {
    if (await fs.pathExists(filePath)) {
      await fs.unlink(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('删除文件失败:', error);
    return false;
  }
};

// 获取文件扩展名
exports.getFileExtension = (filename) => {
  return path.extname(filename).toLowerCase();
};

// 验证手机号格式
exports.validatePhone = (phone) => {
  const phoneRegex = /^1[3-9]\d{9}$/;
  return phoneRegex.test(phone);
};

// 格式化日期
exports.formatDate = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  
  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hours)
    .replace('mm', minutes)
    .replace('ss', seconds);
};

// 生成系统回复
exports.generateSystemReply = (userMessage) => {
  // 简单的自动回复逻辑，可以根据实际需求扩展
  const message = userMessage.toLowerCase();
  
  // 常见问题自动回复
  if (message.includes('价格') || message.includes('多少钱')) {
    return '价格可以商量，请问您对这辆车感兴趣吗？可以留下联系方式，我们会安排专属顾问为您服务。';
  }
  
  if (message.includes('车况') || message.includes('事故')) {
    return '我们所有车辆都经过严格检测，车况良好。您可以预约看车，现场了解详细车况。';
  }
  
  if (message.includes('看车') || message.includes('预约')) {
    return '您可以点击车辆详情页的"预约看车"按钮，填写信息后我们会尽快与您联系安排看车时间。';
  }
  
  if (message.includes('手续') || message.includes('过户')) {
    return '我们提供一站式过户服务，手续简单快捷。具体可以咨询我们的客服。';
  }
  
  // 默认回复
  return '您好！感谢您的咨询。为了给您提供更专业的服务，建议您留下联系方式，我们会安排专属顾问与您联系。';
};

// 处理搜索关键词
exports.handleSearchKeyword = (keyword) => {
  if (!keyword || typeof keyword !== 'string') {
    return '';
  }
  return keyword.trim()
    .replace(/\s+/g, ' ') // 多个空格替换为单个空格
    .replace(/[\s\u3000]+/g, ' '); // 处理全角空格
};