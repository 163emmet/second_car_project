import React, { useState, useEffect } from 'react';
import { userApi } from '../utils/api';

const UserForm = ({ initialData = null, onSubmitSuccess }) => {
  const [formData, setFormData] = useState({
    nickname: '',
    gender: 1,
    real_name: '', // 将birthday改为real_name
    address: '',
    phone: '',
    password: '' // 添加密码字段
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 当编辑模式时，设置表单初始值
  useEffect(() => {
    if (initialData) {
      setFormData({
        nickname: initialData.nickname || '',
        gender: initialData.gender || 1,
        real_name: initialData.real_name || '', // 将birthday改为real_name
        address: initialData.address || '',
        phone: initialData.phone || '',
        password: '' // 编辑模式时不显示密码，所以设置为空
      });
    }
  }, [initialData]);

  // 处理表单字段变化
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'gender' ? parseInt(value) : value
    }));
  };

  // 处理表单提交
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (initialData) {
        // 编辑模式
        await userApi.updateUser(initialData.id, formData);
      } else {
        // 添加模式
        await userApi.createUser(formData);
      }

      // 重置表单
      setFormData({
        nickname: '',
        gender: 1,
        real_name: '', // 将birthday改为real_name
        address: '',
        phone: '',
        password: '' // 重置密码字段
      });

      // 通知父组件提交成功
      if (onSubmitSuccess) {
        onSubmitSuccess();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 移除重复的标题和外层容器，保持与VehicleForm一致的风格 */}
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div>
          <label>昵称:</label>
          <input
            type="text"
            name="nickname"
            value={formData.nickname}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>性别:</label>
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', margin: 0, verticalAlign: 'middle' }}>
              <input
                type="radio"
                name="gender"
                value={1}
                checked={formData.gender === 1}
                onChange={handleChange}
                style={{ verticalAlign: 'middle', margin: 0 }}
              />
              <span style={{ verticalAlign: 'middle' }}>男</span>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '5px', margin: 0, verticalAlign: 'middle' }}>
              <input
                type="radio"
                name="gender"
                value={2}
                checked={formData.gender === 2}
                onChange={handleChange}
                style={{ verticalAlign: 'middle', margin: 0 }}
              />
              <span style={{ verticalAlign: 'middle' }}>女</span>
            </label>
          </div>
        </div>

        <div style={{ marginTop: '15px' }}>
          <label>真实姓名:</label>
          <input
            type="text"
            name="real_name"
            value={formData.real_name}
            onChange={handleChange}
            placeholder="请输入真实姓名"
          />
        </div>

        <div>
          <label>地址:</label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
          />
        </div>

        <div>
          <label>手机号:</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="请输入手机号"
          />
        </div>

        {/* 密码字段 - 只在添加用户时显示 */}
        {!initialData && (
          <div>
            <label>密码:</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="请输入密码"
              required
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="submit-button"
        >
          {loading ? '提交中...' : initialData ? '更新' : '添加'}
        </button>
      </form>
    </>
  );
};

export default UserForm;