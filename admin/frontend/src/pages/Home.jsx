import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const Home = () => {
  return (
    <div className="home-container">
      <aside className="sidebar">
        <nav className="sidebar-nav">
          {/* 导航链接 */}
          <ul className="nav-list">
            <li className="nav-item">
              <NavLink to="vehicles" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <span className="nav-icon">🚗</span>车辆管理
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="users" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <span className="nav-icon">👥</span>用户管理
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="brands" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <span className="nav-icon">🏷️</span>品牌管理
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="models" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <span className="nav-icon">📋</span>型号管理
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="favorites" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <span className="nav-icon">❤️</span>收藏管理
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="orders" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <span className="nav-icon">📦</span>订单管理
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="reservations" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <span className="nav-icon">📅</span>预约管理
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink to="others" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
                <span className="nav-icon">⚙️</span>其他管理
              </NavLink>
            </li>
          </ul>
        </nav>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
};

export default Home;