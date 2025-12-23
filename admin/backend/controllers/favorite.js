const Favorite = require('../models/Favorite');

// 获取所有收藏
const getAllFavorites = async (req, res) => {
  try {
    const favorites = await Favorite.getAllFavorites();
    res.json({ success: true, data: favorites });
  } catch (error) {
    console.error('获取收藏失败:', error);
    res.status(500).json({ success: false, message: '获取收藏失败' });
  }
};

// 根据ID获取收藏
const getFavoriteById = async (req, res) => {
  try {
    const { id } = req.params;
    const favorite = await Favorite.getFavoriteById(id);
    if (!favorite) {
      return res.status(404).json({ success: false, message: '收藏不存在' });
    }
    res.json({ success: true, data: favorite });
  } catch (error) {
    console.error('获取收藏失败:', error);
    res.status(500).json({ success: false, message: '获取收藏失败' });
  }
};

// 删除收藏
const deleteFavorite = async (req, res) => {
  try {
    const { id } = req.params;
    const success = await Favorite.deleteFavorite(id);
    if (!success) {
      return res.status(404).json({ success: false, message: '收藏不存在' });
    }
    res.json({ success: true, message: '删除收藏成功' });
  } catch (error) {
    console.error('删除收藏失败:', error);
    res.status(500).json({ success: false, message: '删除收藏失败' });
  }
};

module.exports = {
  getAllFavorites,
  getFavoriteById,
  deleteFavorite
};