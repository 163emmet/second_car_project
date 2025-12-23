import React from 'react';
import { brandApi } from '../utils/api';

const BrandList = ({ brands, onDelete, onEdit }) => {
  // 处理删除品牌
  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这个品牌吗？')) {
      try {
        await brandApi.deleteBrand(id);
        onDelete(id);
      } catch (error) {
        console.error('删除品牌失败:', error);
        alert('删除品牌失败: ' + error.message);
      }
    }
  };

  return (
    <div className="brand-list">
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>品牌名称</th>
            <th>品牌Logo</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {brands.map((brand) => (
            <tr key={brand.id}>
              <td>{brand.id}</td>
              <td>{brand.name}</td>
              <td>{brand.logo ? <img src={brand.logo} alt={brand.name} style={{ width: '50px' }} /> : '-'}</td>
              <td>{brand.status === 1 ? '启用' : '禁用'}</td>
              <td>
                <button className="btn btn-edit" onClick={() => onEdit(brand)}>编辑</button>
                <button className="btn btn-delete" onClick={() => handleDelete(brand.id)}>删除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BrandList;