import React from 'react';
import { modelApi } from '../utils/api';

const ModelList = ({ models, onDelete, onEdit }) => {
  // 处理删除型号
  const handleDelete = async (id) => {
    if (window.confirm('确定要删除这个型号吗？')) {
      try {
        await modelApi.deleteModel(id);
        onDelete(id);
      } catch (error) {
        console.error('删除型号失败:', error);
        alert('删除型号失败: ' + error.message);
      }
    }
  };

  return (
    <div className="model-list">
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>品牌</th>
            <th>型号名称</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          {models.map((model) => (
            <tr key={model.id}>
              <td>{model.id}</td>
              <td>{model.brand_name}</td>
              <td>{model.name}</td>
              <td>{model.status === 1 ? '启用' : '禁用'}</td>
              <td>
                <button className="btn btn-edit" onClick={() => onEdit(model)}>编辑</button>
                <button className="btn btn-delete" onClick={() => handleDelete(model.id)}>删除</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ModelList;