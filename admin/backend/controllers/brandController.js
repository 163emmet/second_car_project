const Brand = require('../models/Brand');

// 获取所有品牌
const getAllBrands = async (req, res) => {
  try {
    const brands = await Brand.getAllBrands();
    res.json({ success: true, data: brands });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取品牌列表失败', error: error.message });
  }
};

// 获取单个品牌
const getBrandById = async (req, res) => {
  try {
    const brand = await Brand.getBrandById(req.params.id);
    if (brand) {
      res.json({ success: true, data: brand });
    } else {
      res.status(404).json({ success: false, message: '品牌不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '获取品牌失败', error: error.message });
  }
};

// 创建品牌
const createBrand = async (req, res) => {
  try {
    const newBrand = await Brand.createBrand(req.body);
    res.status(201).json({ success: true, message: '创建品牌成功', data: newBrand });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建品牌失败', error: error.message });
  }
};

// 更新品牌
const updateBrand = async (req, res) => {
  try {
    const updatedBrand = await Brand.updateBrand(req.params.id, req.body);
    if (updatedBrand) {
      res.json({ success: true, message: '更新品牌成功', data: updatedBrand });
    } else {
      res.status(404).json({ success: false, message: '品牌不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '更新品牌失败', error: error.message });
  }
};

// 删除品牌
const deleteBrand = async (req, res) => {
  try {
    const result = await Brand.deleteBrand(req.params.id);
    if (result) {
      res.json({ success: true, message: '删除品牌成功' });
    } else {
      res.status(404).json({ success: false, message: '品牌不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '删除品牌失败', error: error.message });
  }
};

module.exports = {
  getAllBrands,
  getBrandById,
  createBrand,
  updateBrand,
  deleteBrand
};