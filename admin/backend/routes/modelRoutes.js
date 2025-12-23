const express = require('express');
const router = express.Router();
const modelController = require('../controllers/modelController');

// 型号路由
router.get('/', modelController.getAllModels);
router.get('/:id', modelController.getModelById);
router.get('/brand/:brandId', modelController.getModelsByBrandId);
router.post('/', modelController.createModel);
router.put('/:id', modelController.updateModel);
router.delete('/:id', modelController.deleteModel);

module.exports = router;