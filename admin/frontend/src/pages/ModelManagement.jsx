import React, { useState, useEffect } from 'react';
import ModelList from '../components/ModelList';
import ModelForm from '../components/ModelForm';
import Modal from '../components/Modal';
import { modelApi, brandApi } from '../utils/api';

const ModelManagement = () => {
  const [models, setModels] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingBrands, setLoadingBrands] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [currentModel, setCurrentModel] = useState(null);

  // 获取型号列表
  const fetchModels = async () => {
    setLoading(true);
    try {
      const response = await modelApi.getAllModels();
      setModels(response.data);
    } catch (error) {
      console.error('获取型号列表失败:', error);
      alert('获取型号列表失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 获取品牌列表
  const fetchBrands = async () => {
    setLoadingBrands(true);
    try {
      const response = await brandApi.getAllBrands();
      setBrands(response.data);
    } catch (error) {
      console.error('获取品牌列表失败:', error);
      alert('获取品牌列表失败: ' + error.message);
    } finally {
      setLoadingBrands(false);
    }
  };

  // 页面加载时获取型号和品牌列表
  useEffect(() => {
    fetchModels();
    fetchBrands();
  }, []);

  // 处理添加型号
  const handleAddModel = () => {
    setCurrentModel(null);
    setShowModal(true);
  };

  // 处理编辑型号
  const handleEditModel = (model) => {
    setCurrentModel(model);
    setShowModal(true);
  };

  // 处理保存型号
  const handleSaveModel = async (modelData) => {
    try {
      if (currentModel) {
        // 更新型号
        await modelApi.updateModel(currentModel.id, modelData);
      } else {
        // 创建型号
        await modelApi.createModel(modelData);
      }
      // 刷新型号列表
      fetchModels();
      // 关闭模态框
      setShowModal(false);
    } catch (error) {
      console.error('保存型号失败:', error);
      alert('保存型号失败: ' + error.message);
    }
  };

  // 处理删除型号
  const handleDeleteModel = (id) => {
    setModels(models.filter(model => model.id !== id));
  };

  // 处理取消操作
  const handleCancel = () => {
    setShowModal(false);
  };

  return (
    <div className="model-management">
      <div className="page-header">
        <h2>型号管理</h2>
        <button className="btn btn-primary" onClick={handleAddModel}>添加型号</button>
      </div>
      
      {loading ? (
        <div className="loading">加载中...</div>
      ) : (
        <ModelList 
          models={models} 
          onEdit={handleEditModel} 
          onDelete={handleDeleteModel} 
        />
      )}

      {/* 型号表单模态框 */}
      <Modal isOpen={showModal} onClose={handleCancel} title={currentModel ? "编辑型号" : "添加型号"}>
        <ModelForm 
          model={currentModel} 
          brands={brands} 
          onSubmit={handleSaveModel} 
        />
      </Modal>
    </div>
  );
};

export default ModelManagement;