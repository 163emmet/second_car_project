const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

// 认证中间件
const authenticateToken = (req, res, next) => {
  // 获取请求头中的Authorization字段
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // 提取Bearer token

  if (!token) {
    return res.status(401).json({ success: false, message: '未提供认证令牌' });
  }

  try {
    // 验证令牌
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: '认证令牌已过期' });
    } else if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: '无效的认证令牌' });
    } else {
      return res.status(401).json({ success: false, message: '认证失败' });
    }
  }
};

module.exports = authenticateToken;
