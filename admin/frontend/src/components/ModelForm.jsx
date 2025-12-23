import React, { useState, useEffect } from 'react';
import { brandApi } from '../utils/api';

const ModelForm = ({ model, brands, onSubmit }) => {
  const [formData, setFormData] = useState({
    brand_id: '',
    name: '',
    status: 1
  });
  const [loadingBrands, setLoadingBrands] = useState(false);

  // 当编辑现有型号时，填充表单数据
  useEffect(() => {
    if (model) {
      setFormData(model);
    } else if (brands && brands.length > 0) {
      // 如果没有编辑的型号且有品牌列表，默认选择第一个品牌
      setFormData(prev => ({
        ...prev,
        brand_id: brands[0].id
      }));
    }
  }, [model, brands]);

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
    <form onSubmit={handleSubmit} className="model-form">
      {/* 删除内部标题，因为模态框已经有标题了 */}
      
      <div className="form-group">
        <label htmlFor="brand_id">所属品牌</label>
        <select
          id="brand_id"
          name="brand_id"
          value={formData.brand_id}
          onChange={handleChange}
          required
          disabled={loadingBrands}
        >
          {loadingBrands ? (
            <option value="">加载品牌中...</option>
          ) : brands.length === 0 ? (
            <option value="">请先添加品牌</option>
          ) : (
            brands.map(brand => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))
          )}
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="name">型号名称</label>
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
        <button type="submit" className="btn btn-primary">{model ? '更新' : '添加'}</button>
      </div>
    </form>
  );
};

export default ModelForm;