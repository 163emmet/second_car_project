import React, { useState, useEffect } from 'react';
import { getReservations, updateReservationStatus, deleteReservation } from '../utils/api';
import { userApi, vehicleApi } from '../utils/api';

const ReservationManagement = () => {
  const [reservations, setReservations] = useState([]);
  const [users, setUsers] = useState({});
  const [vehicles, setVehicles] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingReservationId, setEditingReservationId] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  // 获取所有预约数据
  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await getReservations();
      setReservations(response.data);
      setError(null);
    } catch (err) {
      console.error('获取预约数据失败:', err);
      setError('获取预约数据失败，请重试');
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

  // 更新预约状态
  const handleUpdateStatus = async (id) => {
    if (!newStatus) {
      alert('请选择新状态');
      return;
    }

    try {
      await updateReservationStatus(id, { status: newStatus });
      fetchReservations(); // 重新获取数据
      setEditingReservationId(null);
      setNewStatus('');
    } catch (err) {
      console.error('更新预约状态失败:', err);
      setError('更新预约状态失败，请重试');
    }
  };

  // 删除预约
  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这条预约记录吗？')) {
      try {
        await deleteReservation(id);
        fetchReservations(); // 重新获取数据
      } catch (err) {
        console.error('删除预约失败:', err);
        setError('删除预约失败，请重试');
      }
    }
  };

  // 组件挂载时获取数据
  useEffect(() => {
    fetchUsers();
    fetchVehicles();
    fetchReservations();
  }, []);

  return (
    <div className="reservation-management">
      <h2>预约管理</h2>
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
                <th>预约时间</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((reservation) => (
                <tr key={reservation.id}>
                  <td>{reservation.id}</td>
                  <td>{users[reservation.user_id] || reservation.user_id}</td>
                  <td>{vehicles[reservation.car_id] || reservation.car_id}</td>
                  <td>{new Date(reservation.reservation_time).toLocaleString()}</td>
                  <td>
                    {editingReservationId === reservation.id ? (
                      <select 
                        value={newStatus} 
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="status-select"
                      >
                        <option value="pending">待处理</option>
                        <option value="confirmed">已确认</option>
                        <option value="completed">已完成</option>
                        <option value="cancelled">已取消</option>
                      </select>
                    ) : (
                      <span className={`status-badge ${reservation.status}`}>
                        {reservation.status === 'pending' && '待处理'}
                        {reservation.status === 'confirmed' && '已确认'}
                        {reservation.status === 'completed' && '已完成'}
                        {reservation.status === 'cancelled' && '已取消'}
                      </span>
                    )}
                  </td>
                  <td>{new Date(reservation.created_at).toLocaleString()}</td>
                  <td>
                    {editingReservationId === reservation.id ? (
                      <>
                        <button 
                          className="save-btn"
                          onClick={() => handleUpdateStatus(reservation.id)}
                        >
                          保存
                        </button>
                        <button 
                          className="cancel-btn"
                          onClick={() => {
                            setEditingReservationId(null);
                            setNewStatus('');
                          }}
                        >
                          取消
                        </button>
                      </>
                    ) : (
                      <>
                        <button 
                          className="edit-btn"
                          onClick={() => {
                            setEditingReservationId(reservation.id);
                            setNewStatus(reservation.status);
                          }}
                        >
                          编辑
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDelete(reservation.id)}
                        >
                          删除
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {reservations.length === 0 && <div className="no-data">暂无预约记录</div>}
        </div>
      )}
    </div>
  );
};

export default ReservationManagement;