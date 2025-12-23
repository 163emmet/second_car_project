import { fetchApi } from './api';

const AUTH_BASE_URL = `${process.env.REACT_APP_API_BASE_URL}/api/auth`;

// 管理员登录
export const loginAdmin = async (credentials) => {
  try {
    const response = await fetchApi('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    
    // 保存令牌到本地存储
    if (response.token) {
      localStorage.setItem('adminToken', response.token);
      localStorage.setItem('admin', JSON.stringify(response.admin));
    }
    
    return response;
  } catch (error) {
    throw new Error(error.message);
  }
};

// 管理员注册
export const registerAdmin = async (adminData) => {
  try {
    const response = await fetchApi('/auth/register', {
      method: 'POST',
      body: JSON.stringify(adminData)
    });
    
    // 保存令牌到本地存储
    if (response.token) {
      localStorage.setItem('adminToken', response.token);
      localStorage.setItem('admin', JSON.stringify(response.admin));
    }
    
    return response;
  } catch (error) {
    throw new Error(error.message);
  }
};

// 获取当前登录管理员
export const getCurrentAdmin = () => {
  const admin = localStorage.getItem('admin');
  return admin ? JSON.parse(admin) : null;
};

// 获取认证令牌
export const getAuthToken = () => {
  return localStorage.getItem('adminToken');
};

// 检查是否已登录
export const isLoggedIn = () => {
  return !!getAuthToken();
};

// 登出
export const logout = () => {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('admin');
};
