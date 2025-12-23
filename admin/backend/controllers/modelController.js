const Model = require('../models/Model');

// 获取所有型号
const getAllModels = async (req, res) => {
  try {
    const models = await Model.getAllModels();
    res.json({ success: true, data: models });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取型号列表失败', error: error.message });
  }
};

// 获取单个型号
const getModelById = async (req, res) => {
  try {
    const model = await Model.getModelById(req.params.id);
    if (model) {
      res.json({ success: true, data: model });
    } else {
      res.status(404).json({ success: false, message: '型号不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '获取型号失败', error: error.message });
  }
};

// 根据品牌ID获取型号列表
const getModelsByBrandId = async (req, res) => {
  try {
    const models = await Model.getModelsByBrandId(req.params.brandId);
    res.json({ success: true, data: models });
  } catch (error) {
    res.status(500).json({ success: false, message: '获取型号列表失败', error: error.message });
  }
};

// 创建型号
const createModel = async (req, res) => {
  try {
    const newModel = await Model.createModel(req.body);
    res.status(201).json({ success: true, message: '创建型号成功', data: newModel });
  } catch (error) {
    res.status(500).json({ success: false, message: '创建型号失败', error: error.message });
  }
};

// 更新型号
const updateModel = async (req, res) => {
  try {
    const updatedModel = await Model.updateModel(req.params.id, req.body);
    if (updatedModel) {
      res.json({ success: true, message: '更新型号成功', data: updatedModel });
    } else {
      res.status(404).json({ success: false, message: '型号不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '更新型号失败', error: error.message });
  }
};

// 删除型号
const deleteModel = async (req, res) => {
  try {
    const result = await Model.deleteModel(req.params.id);
    if (result) {
      res.json({ success: true, message: '删除型号成功' });
    } else {
      res.status(404).json({ success: false, message: '型号不存在' });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: '删除型号失败', error: error.message });
  }
};

module.exports = {
  getAllModels,
  getModelById,
  getModelsByBrandId,
  createModel,
  updateModel,
  deleteModel
};