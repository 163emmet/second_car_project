import React, { useState, useEffect } from 'react';

const BrandForm = ({ brand, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    logo: '',
    status: 1
  });

  // 当编辑现有品牌时，填充表单数据
  useEffect(() => {
    if (brand) {
      setFormData(brand);
    }
  }, [brand]);

  // 处理表单字段变化
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // 处理表单提交
  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="brand-form">
      {/* 删除内部标题，因为模态框已经有标题了 */}
      
      <div className="form-group">
        <label htmlFor="name">品牌名称</label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="logo">品牌Logo URL</label>
        <input
          type="text"
          id="logo"
          name="logo"
          value={formData.logo}
          onChange={handleChange}
          placeholder="http://example.com/logo.png"
        />
      </div>

      <div className="form-group">
        <label htmlFor="status">状态</label>
        <select
          id="status"
          name="status"
          value={formData.status}
          onChange={handleChange}
        >
          <option value={1}>启用</option>
          <option value={2}>禁用</option>
        </select>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary">{brand ? '更新' : '添加'}</button>
      </div>
    </form>
  );
};

export default BrandForm;