import React, { useState } from 'react';
import VehicleList from '../components/VehicleList';
import VehicleForm from '../components/VehicleForm';
import Modal from '../components/Modal';

const VehicleManagement = () => {
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // 处理编辑车辆
  const handleEditVehicle = (vehicle) => {
    setSelectedVehicle(vehicle);
    setShowForm(true);
  };

  // 处理添加车辆按钮点击
  const handleAddVehicleClick = () => {
    setSelectedVehicle(null);
    setShowForm(true);
  };

  // 处理表单提交成功
  const handleSubmitSuccess = () => {
    setSelectedVehicle(null);
    setShowForm(false);
    // 触发列表刷新
    setRefreshTrigger(prev => prev + 1);
  };

  // 处理删除车辆
  const handleDeleteVehicle = () => {
    // 触发列表刷新
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="vehicle-management-container">
      <div className="page-header">
        <h1>车辆管理</h1>
        <button 
          className="add-button"
          onClick={handleAddVehicleClick}
        >
          添加车辆
        </button>
      </div>
      
      <VehicleList 
        key={refreshTrigger} // 使用key强制刷新组件
        onEditVehicle={handleEditVehicle} 
        onDeleteVehicle={handleDeleteVehicle} 
      />
      
      <Modal 
        isOpen={showForm} 
        onClose={() => setShowForm(false)} 
        title={selectedVehicle ? '编辑车辆' : '添加车辆'}
      >
        <VehicleForm 
          initialData={selectedVehicle} 
          onSubmitSuccess={handleSubmitSuccess} 
        />
      </Modal>
    </div>
  );
};

export default VehicleManagement;