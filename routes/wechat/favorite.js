const express = require('express');
const router = express.Router();
const { Favorite, Car, CarImage } = require('../../models');
const { Op } = require('sequelize');
const { authMiddleware } = require('../middleware/auth');
const { successResponse, errorResponse, handlePagination } = require('../../utils/helper');

// 获取收藏列表
router.get('/list', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    
    // 获取分页参数
    const { offset, limit: pageLimit } = handlePagination(page, limit);
    
    // 查询收藏列表
    const { count, rows: favorites } = await Favorite.findAndCountAll({
      where: { user_id: userId },
      include: [{
        model: Car,
        as: 'car',  // 使用正确的别名
        attributes: [
          'id', 'name', 'brand', 'series', 'price', 'price_new',
          'mileage', 'year', 'gearbox', 'fuel_type', 'color', 'description'
        ],
        include: [{
          model: CarImage,
          as: 'images',  // 使用正确的别名
          attributes: ['image_url', 'image_type'],
          limit: 1,
          order: [['sort', 'ASC']]
        }],
        where: { status: 1 } // 只显示状态正常的车辆
      }],
      order: [['created_at', 'DESC']],
      limit: pageLimit,
      offset
    });
    
    // 格式化数据
    const formattedList = favorites
      .filter(fav => fav.car) // 过滤掉已下架的车辆
      .map(fav => {
        // 找主图
        const coverImage = fav.car.images?.find(img => img.image_type === 1) || fav.car.images?.[0];
        
        return {
          id: fav.id,
          car_id: fav.car_id,
          created_at: fav.created_at,
          name: fav.car.name,
          brand: fav.car.brand,
          series: fav.car.series,
          price: fav.car.price,
          price_new: fav.car.price_new,
          mileage: fav.car.mileage,
          year: fav.car.year,
          gearbox: fav.car.gearbox,
          fuel_type: fav.car.fuel_type,
          color: fav.car.color,
          description: fav.car.description,
          cover_image: coverImage?.image_url || ''
        };
      });
    
    return successResponse(res, {
      list: formattedList,
      total: count,
      page: Number(page),
      limit: pageLimit
    }, '获取成功');
  } catch (error) {
    console.error('获取收藏列表失败:', error);
    return errorResponse(res, -1, '获取收藏列表失败，请重试');
  }
});

// 添加收藏
router.post('/add', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { car_id } = req.body;
    
    // 参数校验
    if (!car_id) {
      return errorResponse(res, -2, '缺少车辆ID参数');
    }
    
    // 检查车辆是否存在且状态正常
    const car = await Car.findByPk(Number(car_id));
    if (!car || car.status !== 1) {
      return errorResponse(res, -101, '车辆不存在或已下架');
    }
    
    // 检查是否已收藏
    const exists = await Favorite.findOne({
      where: { user_id: userId, car_id: Number(car_id) }
    });
    
    if (exists) {
      return errorResponse(res, -102, '已经收藏过该车辆');
    }
    
    // 添加收藏
    const favorite = await Favorite.create({
      user_id: userId,
      car_id: Number(car_id)
    });
    
    return successResponse(res, {
      favorite_id: favorite.id
    }, '收藏成功');
  } catch (error) {
    console.error('添加收藏失败:', error);
    return errorResponse(res, -1, '添加收藏失败，请重试');
  }
});

// 取消收藏
router.delete('/cancel', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { car_id } = req.body;
    
    // 参数校验
    if (!car_id) {
      return errorResponse(res, -2, '缺少车辆ID参数');
    }
    
    // 查找并删除收藏记录
    const result = await Favorite.destroy({
      where: { user_id: userId, car_id: Number(car_id) }
    });
    
    if (result === 0) {
      return errorResponse(res, -103, '未收藏该车辆');
    }
    
    return successResponse(res, null, '取消收藏成功');
  } catch (error) {
    console.error('取消收藏失败:', error);
    return errorResponse(res, -1, '取消收藏失败，请重试');
  }
});

// 检查车辆是否已收藏
router.get('/check/:carId', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const carId = Number(req.params.carId);
    
    // 检查收藏状态
    const favorite = await Favorite.findOne({
      where: { user_id: userId, car_id: carId }
    });
    
    return successResponse(res, {
      is_favorite: !!favorite,
      favorite_id: favorite?.id || null
    }, '获取成功');
  } catch (error) {
    console.error('检查收藏状态失败:', error);
    return errorResponse(res, -1, '检查收藏状态失败，请重试');
  }
});

// 批量检查车辆收藏状态
router.post('/batch-check', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const { car_ids } = req.body;
    
    if (!Array.isArray(car_ids) || car_ids.length === 0) {
      return errorResponse(res, -2, '请提供有效的车辆ID数组');
    }
    
    // 查询用户收藏的车辆
    const favorites = await Favorite.findAll({
      where: {
        user_id: userId,
        car_id: { [Op.in]: car_ids }
      },
      attributes: ['car_id']
    });
    
    // 构建收藏状态映射
    const favoriteMap = {};
    favorites.forEach(fav => {
      favoriteMap[fav.car_id] = true;
    });
    
    return successResponse(res, favoriteMap, '获取成功');
  } catch (error) {
    console.error('批量检查收藏状态失败:', error);
    return errorResponse(res, -1, '批量检查收藏状态失败，请重试');
  }
});

module.exports = router;