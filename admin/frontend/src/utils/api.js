// API工具函数，用于调用后端API

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api';

// 获取认证令牌
const getAuthToken = () => {
  return localStorage.getItem('adminToken');
};

// 封装API请求
export const fetchApi = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
    // 自动添加认证令牌
    ...(getAuthToken() && { 'Authorization': `Bearer ${getAuthToken()}` })
  };

  const fetchOptions = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  };

  try {
    const response = await fetch(url, fetchOptions);
    const data = await response.json();

    if (!response.ok) {
      // 处理未认证或认证失败的情况
      if (response.status === 401 || response.status === 403) {
        // 清除本地存储的认证信息
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        // 重定向到登录页面
        window.location.href = '/login';
      }
      throw new Error(data.message || `请求失败 (状态码: ${response.status})`);
    }

    return data;
  } catch (error) {
    console.error('API请求错误:', error);
    throw error;
  }
};

// 用户相关API
export const userApi = {
  // 获取所有用户
  getAllUsers: () => fetchApi('/users'),
  // 获取单个用户
  getUserById: (id) => fetchApi(`/users/${id}`),
  // 创建用户
  createUser: (userData) => fetchApi('/users', {
    method: 'POST',
    body: JSON.stringify(userData),
  }),
  // 更新用户
  updateUser: (id, userData) => fetchApi(`/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  }),
  // 删除用户
  deleteUser: (id) => fetchApi(`/users/${id}`, {
    method: 'DELETE',
  }),
};

// 车辆相关API
export const vehicleApi = {
  // 获取所有车辆
  getAllVehicles: () => fetchApi('/vehicles'),
  // 获取单个车辆
  getVehicleById: (id) => fetchApi(`/vehicles/${id}`),
  // 创建车辆
  createVehicle: (vehicleData) => fetchApi('/vehicles', {
    method: 'POST',
    body: JSON.stringify(vehicleData),
  }),
  // 更新车辆
  updateVehicle: (id, vehicleData) => fetchApi(`/vehicles/${id}`, {
    method: 'PUT',
    body: JSON.stringify(vehicleData),
  }),
  // 删除车辆
  deleteVehicle: (id) => fetchApi(`/vehicles/${id}`, {
    method: 'DELETE',
  }),
};

// 品牌相关API
export const brandApi = {
  // 获取所有品牌
  getAllBrands: () => fetchApi('/brands'),
  // 获取单个品牌
  getBrandById: (id) => fetchApi(`/brands/${id}`),
  // 创建品牌
  createBrand: (brandData) => fetchApi('/brands', {
    method: 'POST',
    body: JSON.stringify(brandData),
  }),
  // 更新品牌
  updateBrand: (id, brandData) => fetchApi(`/brands/${id}`, {
    method: 'PUT',
    body: JSON.stringify(brandData),
  }),
  // 删除品牌
  deleteBrand: (id) => fetchApi(`/brands/${id}`, {
    method: 'DELETE',
  }),
};

// 型号相关API
export const modelApi = {
  // 获取所有型号
  getAllModels: () => fetchApi('/models'),
  // 获取单个型号
  getModelById: (id) => fetchApi(`/models/${id}`),
  // 根据品牌ID获取型号列表
  getModelsByBrandId: (brandId) => fetchApi(`/models/brand/${brandId}`),
  // 创建型号
  createModel: (modelData) => fetchApi('/models', {
    method: 'POST',
    body: JSON.stringify(modelData),
  }),
  // 更新型号
  updateModel: (id, modelData) => fetchApi(`/models/${id}`, {
    method: 'PUT',
    body: JSON.stringify(modelData),
  }),
  // 删除型号
  deleteModel: (id) => fetchApi(`/models/${id}`, {
    method: 'DELETE',
  }),
};

// 收藏相关API
export const getFavorites = () => fetchApi('/favorites');
export const getFavoriteById = (id) => fetchApi(`/favorites/${id}`);
export const createFavorite = (favoriteData) => fetchApi('/favorites', {
  method: 'POST',
  body: JSON.stringify(favoriteData),
});
export const updateFavorite = (id, favoriteData) => fetchApi(`/favorites/${id}`, {
  method: 'PUT',
  body: JSON.stringify(favoriteData),
});
export const deleteFavorite = (id) => fetchApi(`/favorites/${id}`, {
  method: 'DELETE',
});

// 订单相关API
export const getOrders = () => fetchApi('/orders');
export const getOrderById = (id) => fetchApi(`/orders/${id}`);
export const createOrder = (orderData) => fetchApi('/orders', {
  method: 'POST',
  body: JSON.stringify(orderData),
});
export const updateOrderStatus = (id, statusData) => fetchApi(`/orders/${id}/status`, {
  method: 'PUT',
  body: JSON.stringify(statusData),
});
export const deleteOrder = (id) => fetchApi(`/orders/${id}`, {
  method: 'DELETE',
});

// 预约相关API
export const getReservations = () => fetchApi('/reservations');
export const getReservationById = (id) => fetchApi(`/reservations/${id}`);
export const createReservation = (reservationData) => fetchApi('/reservations', {
  method: 'POST',
  body: JSON.stringify(reservationData),
});
export const updateReservationStatus = (id, statusData) => fetchApi(`/reservations/${id}/status`, {
  method: 'PUT',
  body: JSON.stringify(statusData),
});
export const deleteReservation = (id) => fetchApi(`/reservations/${id}`, {
  method: 'DELETE',
});