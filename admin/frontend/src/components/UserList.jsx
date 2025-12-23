import React, { useState, useEffect } from 'react';
import { userApi } from '../utils/api';

const UserList = ({ onEditUser, onDeleteUser }) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 获取用户列表
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await userApi.getAllUsers();
        // 手动按ID倒序排序，确保显示顺序正确
        const sortedUsers = response.data.sort((a, b) => b.id - a.id);
        setUsers(sortedUsers);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // 处理删除用户
  const handleDelete = async (id) => {
    try {
      await userApi.deleteUser(id);
      setUsers(users.filter(user => user.id !== id));
      if (onDeleteUser) {
        onDeleteUser();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="user-list-container">
      {loading ? (
        <div className="loading">加载中...</div>
      ) : error ? (
        <div className="error">错误: {error}</div>
      ) : (
        <table className="user-table">
          <thead>
            <tr className="table-header">
              <th className="table-cell">ID</th>
              <th className="table-cell">微信昵称</th>
              <th className="table-cell">手机号</th>
              <th className="table-cell">性别</th>
              <th className="table-cell">真实姓名</th> {/* 将生日改为真实姓名 */}
              <th className="table-cell">地址</th>
              <th className="table-cell">操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="table-row">
                <td className="table-cell">{user.id}</td>
                <td className="table-cell">{user.nickname || '未设置'}</td>
                <td className="table-cell">{user.phone || '未绑定'}</td>
                <td className="table-cell">{user.gender === 1 ? '男' : '女'}</td>
                <td className="table-cell">{user.real_name || '未设置'}</td> {/* 将生日改为真实姓名 */}
                <td className="table-cell">{user.address || '未设置'}</td>
                <td className="table-cell table-actions">
                  <button 
                    onClick={() => onEditUser(user)} 
                    className="edit-button"
                  >
                    编辑
                  </button>
                  <button 
                    onClick={() => handleDelete(user.id)} 
                    className="delete-button"
                  >
                    删除
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default UserList;