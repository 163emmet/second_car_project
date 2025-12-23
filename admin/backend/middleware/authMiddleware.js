const jwt = require('jsonwebtoken');
require('dotenv').config();

// 认证中间件，验证JWT令牌
const authenticateToken = (req, res, next) => {
  // 从请求头中获取Authorization字段
  const authHeader = req.headers['authorization'];
  // 提取令牌部分 (Bearer token)
  const token = authHeader && authHeader.split(' ')[1];

  if (token == null) {
    return res.status(401).json({ message: '未提供认证令牌' });
  }

  // 验证令牌
  jwt.verify(token, process.env.JWT_SECRET, (err, admin) => {
    if (err) {
      return res.status(403).json({ message: '无效的认证令牌' });
    }
    
    // 将管理员信息存储在请求对象中，以便后续中间件或路由使用
    req.admin = admin;
    next();
  });
};

module.exports = authenticateToken;