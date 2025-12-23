import React, { useState } from 'react';
import UserList from '../components/UserList';
import UserForm from '../components/UserForm';
import Modal from '../components/Modal';

const UserManagement = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [refresh, setRefresh] = useState(0);

  // 处理编辑用户
  const handleEditUser = (user) => {
    setSelectedUser(user);
    setShowForm(true);
  };

  // 处理添加用户按钮点击
  const handleAddUserClick = () => {
    setSelectedUser(null);
    setShowForm(true);
  };

  // 处理表单提交成功
  const handleSubmitSuccess = () => {
    setSelectedUser(null);
    setShowForm(false);
    setRefresh(prev => prev + 1); // 触发用户列表刷新
  };

  // 处理删除用户成功
  const handleDeleteSuccess = () => {
    setRefresh(prev => prev + 1); // 触发用户列表刷新
  };

  return (
    <div className="user-management-container">
      <div className="page-header">
        <h1>用户管理</h1>
        <button 
          className="add-button"
          onClick={handleAddUserClick}
        >
          添加用户
        </button>
      </div>
      
      <UserList 
        key={refresh} // 使用key强制组件刷新
        onEditUser={handleEditUser} 
        onDeleteUser={handleDeleteSuccess} 
      />
      
      <Modal 
        isOpen={showForm} 
        onClose={() => setShowForm(false)} 
        title={selectedUser ? '编辑用户' : '添加用户'}
      >
        <UserForm 
          initialData={selectedUser} 
          onSubmitSuccess={handleSubmitSuccess} 
        />
      </Modal>
    </div>
  );
};

export default UserManagement;