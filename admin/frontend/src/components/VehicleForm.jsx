import React, { useState, useEffect } from 'react';
import { vehicleApi, brandApi, modelApi } from '../utils/api';

const VehicleForm = ({ initialData = null, onSubmitSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    series: '',
    year: 2023,
    price: '',
    price_new: '',
    mileage: '',
    location: '',
    age: 0,
    gearbox: '',
    fuel_type: '',
    displacement: '',
    emission_standard: '',
    color: '',
    body_type: '',
    description: '',
    main_image: '/images/default.jpg',
    detail_images: [],
    status: 1,
    is_recommend: 0
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // 新增品牌和系列选项状态
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [loadingBrands, setLoadingBrands] = useState(false);
  const [loadingModels, setLoadingModels] = useState(false);

  // 获取品牌列表
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        setLoadingBrands(true);
        const response = await brandApi.getAllBrands();
        setBrands(response.data);
      } catch (err) {
        console.error('获取品牌列表失败:', err);
        setBrands([]);
      } finally {
        setLoadingBrands(false);
      }
    };

    fetchBrands();
  }, []);

  // 当品牌变化时，获取对应的系列列表
  useEffect(() => {
    if (!formData.brand) {
      setModels([]);
      return;
    }

    const fetchModels = async () => {
      try {
        setLoadingModels(true);
        // 直接使用品牌ID获取型号列表
        const response = await modelApi.getModelsByBrandId(formData.brand);
        setModels(response.data);
      } catch (err) {
        console.error('获取系列列表失败:', err);
        setModels([]);
      } finally {
        setLoadingModels(false);
      }
    };

    fetchModels();
  }, [formData.brand]);

  // 当编辑模式时，设置表单初始值
  useEffect(() => {
    if (initialData && brands.length > 0) {
      // 解析detail_images字段，如果是字符串则转换为数组
      const detailImages = Array.isArray(initialData.detail_images) ? 
        initialData.detail_images : 
        (initialData.detail_images ? JSON.parse(initialData.detail_images) : []);
      
      // 将品牌名称转换为品牌ID
      let brandId = '';
      if (initialData.brand) {
        const selectedBrand = brands.find(b => b.name === initialData.brand);
        if (selectedBrand) {
          brandId = selectedBrand.id;
        }
      }
      
      setFormData({
        name: initialData.name || '',
        brand: brandId,
        series: initialData.series || '',
        year: initialData.year || 2023,
        price: initialData.price || '',
        price_new: initialData.price_new || '',
        mileage: initialData.mileage || '',
        location: initialData.location || '',
        age: initialData.age || 0,
        gearbox: initialData.gearbox || '',
        fuel_type: initialData.fuel_type || '',
        displacement: initialData.displacement || '',
        emission_standard: initialData.emission_standard || '',
        color: initialData.color || '',
        body_type: initialData.body_type || '',
        description: initialData.description || '',
        main_image: initialData.main_image || '/images/default.jpg',
        detail_images: detailImages,
        status: initialData.status || 1,
        is_recommend: initialData.is_recommend || 0
      });
    }
  }, [initialData, brands]);

  // 处理表单字段变化
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'year' || name === 'age' || name === 'status' || name === 'is_recommend' ? parseInt(value) : value
    }));
  };

  // 处理详情图输入变化
  const handleDetailImageChange = (index, value) => {
    const newDetailImages = [...formData.detail_images];
    newDetailImages[index] = value;
    setFormData(prev => ({
      ...prev,
      detail_images: newDetailImages
    }));
  };

  // 添加新的详情图输入框
  const addDetailImage = () => {
    setFormData(prev => ({
      ...prev,
      detail_images: [...prev.detail_images, '']
    }));
  };

  // 删除详情图输入框
  const removeDetailImage = (index) => {
    const newDetailImages = formData.detail_images.filter((_, i) => i !== index);
    setFormData(prev => ({
      ...prev,
      detail_images: newDetailImages
    }));
  };

  // 处理表单提交
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // 过滤掉空的详情图路径
      const filteredFormData = {
        ...formData,
        detail_images: formData.detail_images.filter(img => img.trim() !== '')
      };

      // 将品牌ID转换为品牌名称
      if (formData.brand) {
        const selectedBrand = brands.find(b => b.id === parseInt(formData.brand));
        if (selectedBrand) {
          filteredFormData.brand = selectedBrand.name;
        }
      }

      if (initialData) {
        // 编辑模式
        await vehicleApi.updateVehicle(initialData.id, filteredFormData);
      } else {
        // 添加模式
        await vehicleApi.createVehicle(filteredFormData);
      }

      // 重置表单
      setFormData({
        name: '',
        brand: '',
        series: '',
        year: 2023,
        price: '',
        price_new: '',
        mileage: '',
        location: '',
        age: 0,
        gearbox: '',
        fuel_type: '',
        displacement: '',
        emission_standard: '',
        color: '',
        body_type: '',
        description: '',
        main_image: '/images/default.jpg',
        detail_images: [],
        status: 1,
        is_recommend: 0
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
      {/* 移除外层的.card容器，避免双重背景和阴影 */}
      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div>
          <label>名称:</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>品牌:</label>
          {loadingBrands ? (
            <div>加载中...</div>
          ) : (
            <select
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              required
            >
              <option value="">请选择品牌</option>
              {brands.map(brand => (
                <option key={brand.id} value={brand.id}>
                  {brand.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label>系列:</label>
          {loadingModels ? (
            <div>加载中...</div>
          ) : (
            <select
              name="series"
              value={formData.series}
              onChange={handleChange}
              required
              disabled={!formData.brand}
            >
              <option value="">请选择系列</option>
              {models.map(model => (
                <option key={model.id} value={model.name}>
                  {model.name}
                </option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label>年份:</label>
          <input
            type="number"
            name="year"
            value={formData.year}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>价格(万):</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            step="0.01"
            required
          />
        </div>

        <div>
          <label>新车价格(万):</label>
          <input
            type="number"
            name="price_new"
            value={formData.price_new}
            onChange={handleChange}
            step="0.01"
            required
          />
        </div>

        <div>
          <label>里程(万公里):</label>
          <input
            type="number"
            name="mileage"
            value={formData.mileage}
            onChange={handleChange}
            step="0.01"
            required
          />
        </div>

        <div>
          <label>位置:</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>车龄:</label>
          <input
            type="number"
            name="age"
            value={formData.age}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>变速箱:</label>
          <input
            type="text"
            name="gearbox"
            value={formData.gearbox}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>燃料类型:</label>
          <input
            type="text"
            name="fuel_type"
            value={formData.fuel_type}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>排量:</label>
          <input
            type="text"
            name="displacement"
            value={formData.displacement}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>排放标准:</label>
          <input
            type="text"
            name="emission_standard"
            value={formData.emission_standard}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>颜色:</label>
          <input
            type="text"
            name="color"
            value={formData.color}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>车身类型:</label>
          <input
            type="text"
            name="body_type"
            value={formData.body_type}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>描述:</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            required
          />
        </div>

        <div>
          <label>主图路径:</label>
          <input
            type="text"
            name="main_image"
            value={formData.main_image}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label>详情图路径:</label>
          <div className="detail-images-container">
            {formData.detail_images.map((image, index) => (
              <div key={index} className="detail-image-input-group">
                <input
                  type="text"
                  value={image}
                  onChange={(e) => handleDetailImageChange(index, e.target.value)}
                  placeholder={`详情图 ${index + 1} 路径`}
                  className="detail-image-input"
                />
                <button
                  type="button"
                  onClick={() => removeDetailImage(index)}
                  className="remove-image-button"
                >
                  删除
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={addDetailImage}
              className="add-image-button"
            >
              添加详情图
            </button>
          </div>
        </div>

        <div>
          <label>状态:</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            required
          >
            <option value={1}>在售</option>
            <option value={0}>已售</option>
          </select>
        </div>

        <div>
          <label>推荐:</label>
          <select
            name="is_recommend"
            value={formData.is_recommend}
            onChange={handleChange}
            required
          >
            <option value={0}>不推荐</option>
            <option value={1}>推荐</option>
          </select>
        </div>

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

export default VehicleForm;