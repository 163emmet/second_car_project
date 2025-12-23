const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// 加载环境变量
dotenv.config();

// 创建Express应用
const app = express();

// 配置中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 注册路由
const userRoutes = require('./routes/userRoutes');
const vehicleRoutes = require('./routes/vehicleRoutes');
const authRoutes = require('./routes/authRoutes');
const brandRoutes = require('./routes/brandRoutes');
const modelRoutes = require('./routes/modelRoutes');
const favoriteRoutes = require('./routes/favorite');
const orderRoutes = require('./routes/order');
const reservationRoutes = require('./routes/reservation');

// 导入认证中间件
const authenticateToken = require('./middleware/authMiddleware');

// 注册认证路由（不需要认证）
app.use('/api/auth', authRoutes);

// 注册受保护的API路由（需要认证）
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/vehicles', authenticateToken, vehicleRoutes);
app.use('/api/brands', authenticateToken, brandRoutes);
app.use('/api/models', authenticateToken, modelRoutes);
app.use('/api/favorites', authenticateToken, favoriteRoutes);
app.use('/api/orders', authenticateToken, orderRoutes);
app.use('/api/reservations', authenticateToken, reservationRoutes);

// 健康检查路由
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'API is running' });
});

// 获取端口号
const PORT = process.env.PORT || 3000;

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});