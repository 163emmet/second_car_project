import React, { useState, useEffect } from 'react';
import BrandList from '../components/BrandList';
import BrandForm from '../components/BrandForm';
import Modal from '../components/Modal';
import { brandApi } from '../utils/api';

const BrandManagement = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentBrand, setCurrentBrand] = useState(null);

  // 获取品牌列表
  const fetchBrands = async () => {
    setLoading(true);
    try {
      const response = await brandApi.getAllBrands();
      setBrands(response.data);
    } catch (error) {
      console.error('获取品牌列表失败:', error);
      alert('获取品牌列表失败: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // 页面加载时获取品牌列表
  useEffect(() => {
    fetchBrands();
  }, []);

  // 处理添加品牌
  const handleAddBrand = () => {
    setCurrentBrand(null);
    setShowModal(true);
  };

  // 处理编辑品牌
  const handleEditBrand = (brand) => {
    setCurrentBrand(brand);
    setShowModal(true);
  };

  // 处理保存品牌
  const handleSaveBrand = async (brandData) => {
    try {
      if (currentBrand) {
        // 更新品牌
        await brandApi.updateBrand(currentBrand.id, brandData);
      } else {
        // 创建品牌
        await brandApi.createBrand(brandData);
      }
      // 刷新品牌列表
      fetchBrands();
      // 关闭模态框
      setShowModal(false);
    } catch (error) {
      console.error('保存品牌失败:', error);
      alert('保存品牌失败: ' + error.message);
    }
  };

  // 处理删除品牌
  const handleDeleteBrand = (id) => {
    setBrands(brands.filter(brand => brand.id !== id));
  };

  // 处理取消操作
  const handleCancel = () => {
    setShowModal(false);
  };

  return (
    <div className="brand-management">
      <div className="page-header">
        <h2>品牌管理</h2>
        <button className="btn btn-primary" onClick={handleAddBrand}>添加品牌</button>
      </div>
      
      {loading ? (
        <div className="loading">加载中...</div>
      ) : (
        <BrandList 
          brands={brands} 
          onEdit={handleEditBrand} 
          onDelete={handleDeleteBrand} 
        />
      )}

      {/* 品牌表单模态框 */}
      <Modal isOpen={showModal} onClose={handleCancel} title={currentBrand ? "编辑品牌" : "添加品牌"}>
        <BrandForm 
          brand={currentBrand} 
          onSubmit={handleSaveBrand} 
        />
      </Modal>
    </div>
  );
};

export default BrandManagement;