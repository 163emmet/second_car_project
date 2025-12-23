import React, { useState, useEffect } from 'react';
import { getOrders, updateOrderStatus, deleteOrder } from '../utils/api';
import { userApi, vehicleApi } from '../utils/api';

const OrderManagement = () => {
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState({});
  const [vehicles, setVehicles] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingOrderId, setEditingOrderId] = useState(null);
  const [newStatus, setNewStatus] = useState('');

  // 获取所有订单数据
  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getOrders();
      setOrders(response.data);
      setError(null);
    } catch (err) {
      console.error('获取订单数据失败:', err);
      setError('获取订单数据失败，请重试');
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

  // 更新订单状态
  const handleUpdateStatus = async (id) => {
    if (!newStatus) {
      alert('请选择新状态');
      return;
    }

    try {
      await updateOrderStatus(id, { status: newStatus });
      fetchOrders(); // 重新获取数据
      setEditingOrderId(null);
      setNewStatus('');
    } catch (err) {
      console.error('更新订单状态失败:', err);
      setError('更新订单状态失败，请重试');
    }
  };

  // 删除订单
  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这条订单记录吗？')) {
      try {
        await deleteOrder(id);
        fetchOrders(); // 重新获取数据
      } catch (err) {
        console.error('删除订单失败:', err);
        setError('删除订单失败，请重试');
      }
    }
  };

  // 组件挂载时获取数据
  useEffect(() => {
    fetchUsers();
    fetchVehicles();
    fetchOrders();
  }, []);

  return (
    <div className="order-management">
      <h2>订单管理</h2>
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
                <th>价格</th>
                <th>状态</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{users[order.user_id] || order.user_id}</td>
                  <td>{vehicles[order.car_id] || order.car_id}</td>
                  <td>¥{parseFloat(order.price)?.toFixed(2) || 0}</td>
                  <td>
                    {editingOrderId === order.id ? (
                      <select 
                        value={newStatus} 
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="status-select"
                      >
                        <option value="pending">待处理</option>
                        <option value="completed">已完成</option>
                        <option value="cancelled">已取消</option>
                      </select>
                    ) : (
                      <span className={`status-badge ${order.status}`}>
                        {order.status === 'pending' && '待处理'}
                        {order.status === 'completed' && '已完成'}
                        {order.status === 'cancelled' && '已取消'}
                      </span>
                    )}
                  </td>
                  <td>{new Date(order.created_at).toLocaleString()}</td>
                  <td>
                    {editingOrderId === order.id ? (
                      <>
                        <button 
                          className="save-btn"
                          onClick={() => handleUpdateStatus(order.id)}
                        >
                          保存
                        </button>
                        <button 
                          className="cancel-btn"
                          onClick={() => {
                            setEditingOrderId(null);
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
                            setEditingOrderId(order.id);
                            setNewStatus(order.status);
                          }}
                        >
                          编辑
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDelete(order.id)}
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
          {orders.length === 0 && <div className="no-data">暂无订单记录</div>}
        </div>
      )}
    </div>
  );
};

export default OrderManagement;