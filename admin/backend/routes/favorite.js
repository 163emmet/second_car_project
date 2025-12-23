const express = require('express');
const router = express.Router();
const favoriteController = require('../controllers/favorite');
const authMiddleware = require('../middleware/authMiddleware');

// 获取所有收藏
router.get('/', authMiddleware, favoriteController.getAllFavorites);

// 根据ID获取收藏
router.get('/:id', authMiddleware, favoriteController.getFavoriteById);

// 删除收藏
router.delete('/:id', authMiddleware, favoriteController.deleteFavorite);

module.exports = router;