import React, { useState, useEffect } from 'react';
import { vehicleApi } from '../utils/api';

const VehicleList = ({ onEditVehicle, onDeleteVehicle }) => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 获取车辆列表
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        setLoading(true);
        const response = await vehicleApi.getAllVehicles();
        // 添加调试信息，查看返回数据的ID顺序
        console.log('车辆列表数据:', response.data);
        console.log('车辆ID顺序:', response.data.map(vehicle => vehicle.id));
        // 确保detail_images是数组，避免重复解析JSON
        const vehiclesWithImages = response.data.map(vehicle => ({
          ...vehicle,
          detail_images: Array.isArray(vehicle.detail_images) ? vehicle.detail_images : 
                        (vehicle.detail_images ? JSON.parse(vehicle.detail_images) : [])
        }));
        // 手动按ID倒序排序，确保显示顺序正确
        vehiclesWithImages.sort((a, b) => b.id - a.id);
        setVehicles(vehiclesWithImages);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchVehicles();
  }, []);

  // 处理删除车辆
  const handleDelete = async (id) => {
    try {
      await vehicleApi.deleteVehicle(id);
      setVehicles(vehicles.filter(vehicle => vehicle.id !== id));
      if (onDeleteVehicle) {
        onDeleteVehicle();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="vehicle-list-container">
      {loading ? (
        <div className="loading">加载中...</div>
      ) : error ? (
        <div className="error">错误: {error}</div>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>名称</th>
              <th>品牌</th>
              <th>系列</th>
              <th>年份</th>
              <th>价格 (万)</th>
              <th>新车价格 (万)</th>
              <th>里程 (万公里)</th>
              <th>位置</th>
              <th>详情图</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {vehicles.map((vehicle, index) => (
              <tr key={vehicle.id}>
                <td>{vehicle.id}</td>
                <td>{vehicle.name}</td>
                <td>{vehicle.brand}</td>
                <td>{vehicle.series}</td>
                <td>{vehicle.year}</td>
                <td>{vehicle.price}</td>
                <td>{vehicle.price_new}</td>
                <td>{vehicle.mileage}</td>
                <td>{vehicle.location}</td>
                <td>
                  <div className="detail-images-preview">
                    <span className="image-count">{vehicle.detail_images?.length || 0} 张</span>
                    {vehicle.detail_images?.length > 0 && (
                      <div className={`image-preview-container ${index < 3 ? 'top-positioned' : ''}`}>
                        {vehicle.detail_images.map((image, imgIndex) => (
                          <img 
                            key={imgIndex} 
                            src={image} 
                            alt={`详情图 ${imgIndex + 1}`} 
                            className="image-preview"
                            title={`详情图 ${imgIndex + 1}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </td>
                <td>
                  <button 
                    onClick={() => onEditVehicle(vehicle)} 
                    className="edit-button"
                  >
                    编辑
                  </button>
                  <button 
                    onClick={() => handleDelete(vehicle.id)} 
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

export default VehicleList;