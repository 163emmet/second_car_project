import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import './App.css';
import Home from './pages/Home';
import UserManagement from './pages/UserManagement';
import VehicleManagement from './pages/VehicleManagement';
import BrandManagement from './pages/BrandManagement';
import ModelManagement from './pages/ModelManagement';
import FavoriteManagement from './pages/FavoriteManagement';
import OrderManagement from './pages/OrderManagement';
import ReservationManagement from './pages/ReservationManagement';
import OthersManagement from './pages/OthersManagement';
import LoginPage from './pages/LoginPage';
import Navigation from './components/Navigation';
import { isLoggedIn, logout, getCurrentAdmin } from './utils/auth';

// 私有路由组件，用于保护需要认证的页面
const PrivateRoute = ({ children }) => {
  return isLoggedIn() ? children : <Navigate to="/login" replace />;
};

// 头部组件
const Header = () => {
  const navigate = useNavigate();
  const currentAdmin = getCurrentAdmin();

  // 处理登出
  const handleLogout = () => {
    logout();
    // 重定向到登录页面
    navigate('/login');
  };

  return (
    <header className="App-header">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', padding: '0 2rem' }}>
        <h1>后台管理系统</h1>
        {/* 只有登录后才显示登录信息和退出按钮 */}
        {isLoggedIn() && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <span style={{ color: 'white', fontSize: '0.9rem' }}>
              当前登录: {currentAdmin?.username || '管理员'}
            </span>
            <button
              onClick={handleLogout}
              style={{ 
                backgroundColor: '#e74c3c', 
                color: 'white', 
                border: 'none', 
                padding: '0.5rem 1rem', 
                borderRadius: '4px',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease'
              }}
            >
              退出
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

function App() {
  return (
    <Router>
      <div className="App">
        {/* 始终显示标题栏，登录/退出按钮在组件内部根据登录状态显示 */}
        <Header />
        
        <main>
          <Routes>
            {/* 公共路由 */}
            <Route path="/login" element={<LoginPage />} />
            
            {/* 私有路由 - 嵌套路由结构 */}
            <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>}>
              {/* 默认重定向到车辆管理 */}
              <Route index element={<Navigate to="vehicles" replace />} />
              {/* 用户管理 */}
              <Route path="users" element={<UserManagement />} />
              {/* 车辆管理 */}
              <Route path="vehicles" element={<VehicleManagement />} />
              {/* 品牌管理 */}
              <Route path="brands" element={<BrandManagement />} />
              {/* 型号管理 */}
              <Route path="models" element={<ModelManagement />} />
              {/* 收藏管理 */}
              <Route path="favorites" element={<FavoriteManagement />} />
              {/* 订单管理 */}
              <Route path="orders" element={<OrderManagement />} />
              {/* 预约管理 */}
              <Route path="reservations" element={<ReservationManagement />} />
              {/* 其他管理 */}
              <Route path="others" element={<OthersManagement />} />
            </Route>
            
            {/* 默认路由 */}
            <Route path="*" element={<Navigate to={isLoggedIn() ? "/" : "/login"} replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;