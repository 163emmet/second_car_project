import React, { useState, useEffect } from 'react';
import { getFavorites, deleteFavorite } from '../utils/api';
import { userApi, vehicleApi } from '../utils/api';

const FavoriteManagement = () => {
  const [favorites, setFavorites] = useState([]);
  const [users, setUsers] = useState({});
  const [vehicles, setVehicles] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 获取所有收藏数据
  const fetchFavorites = async () => {
    try {
      setLoading(true);
      const response = await getFavorites();
      setFavorites(response.data);
      setError(null);
    } catch (err) {
      console.error('获取收藏数据失败:', err);
      setError('获取收藏数据失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  // 获取所有用户数据
  const fetchUsers = async () => {
    try {
      const response = await userApi.getAllUsers();
      // 将用户数据转换为以ID为键的对象，方便查找
      const usersMap = response.data.reduce((map, user) => {
        map[user.id] = user.nickname;
        return map;
      }, {});
      setUsers(usersMap);
    } catch (err) {
      console.error('获取用户数据失败:', err);
    }
  };

  // 获取所有车辆数据
  const fetchVehicles = async () => {
    try {
      const response = await vehicleApi.getAllVehicles();
      // 将车辆数据转换为以ID为键的对象，方便查找
      const vehiclesMap = response.data.reduce((map, vehicle) => {
        map[vehicle.id] = vehicle.name;
        return map;
      }, {});
      setVehicles(vehiclesMap);
    } catch (err) {
      console.error('获取车辆数据失败:', err);
    }
  };

  // 删除收藏
  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这条收藏记录吗？')) {
      try {
        await deleteFavorite(id);
        fetchFavorites(); // 重新获取数据
      } catch (err) {
        console.error('删除收藏失败:', err);
        setError('删除收藏失败，请重试');
      }
    }
  };

  // 组件挂载时获取数据
  useEffect(() => {
    fetchUsers();
    fetchVehicles();
    fetchFavorites();
  }, []);

  return (
    <div className="favorite-management">
      <h2>收藏管理</h2>
      {error && <div className="error-message">{error}</div>}
      {loading ? (
        <div className="loading">加载中...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>用户昵称</th>
                <th>车辆名称</th>
                <th>收藏时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {favorites.map((favorite) => (
                <tr key={favorite.id}>
                  <td>{favorite.id}</td>
                  <td>{users[favorite.user_id] || favorite.user_id}</td>
                  <td>{vehicles[favorite.car_id] || favorite.car_id}</td>
                  <td>{new Date(favorite.created_at).toLocaleString()}</td>
                  <td>
                    <button 
                      className="delete-btn"
                      onClick={() => handleDelete(favorite.id)}
                    >
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {favorites.length === 0 && <div className="no-data">暂无收藏记录</div>}
        </div>
      )}
    </div>
  );
};

export default FavoriteManagement;