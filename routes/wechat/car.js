// 导入所需模块
const express = require('express');
const router = express.Router();
const { Op, Sequelize } = require('sequelize');
const { Car, CarImage, sequelize } = require('../../models');
const { successResponse, errorResponse, handleSearchKeyword, handlePagination } = require('../../utils/helper');
const { optionalAuthMiddleware } = require('../middleware/auth');

// 辅助函数：将图片URL转换为完整URL
function formatImageUrl(url) {
  if (!url) return '';
  // 如果已经是完整URL，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  // 否则拼接完整URL
  if (url.startsWith('/')) {
    return `http://127.0.0.1:3000${url}`;
  }
  return `http://127.0.0.1:3000/${url}`;
}

// 获取车辆列表
router.get('/list', optionalAuthMiddleware, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      brand, 
      min_price, 
      max_price, 
      type, 
      fuel_type 
    } = req.query;
    
    // 构建查询条件
    const where = { status: 1 }; // 只查询状态正常的车辆
    
    if (brand) {
      where.brand = brand;
    }
    
    if (min_price) {
      where.price = { ...where.price, [Op.gte]: Number(min_price) };
    }
    
    if (max_price) {
      where.price = { ...where.price, [Op.lte]: Number(max_price) };
    }
    
    if (type) {
      where.type = type;
    }
    
    if (fuel_type) {
      where.fuel_type = fuel_type;
    }
    
    // 获取分页参数
    const { offset, limit: pageLimit } = handlePagination(page, limit);
    
    // 查询车辆列表，包含图片信息
    const { count, rows: cars } = await Car.findAndCountAll({
      where,
      attributes: [
        'id', 'name', 'brand', 'series', 'year', 'price', 'price_new',
        'mileage', 'gearbox', 'fuel_type', 'color', 'description'
      ],
      include: [
        {
          model: CarImage,
          as: 'images', // 添加as: 'images'，与模型定义一致
          attributes: ['id', 'car_id', 'image_url', 'image_type', 'sort'],
          order: [['sort', 'ASC']]
        }
      ],
      order: [['id', 'DESC']],
      limit: pageLimit,
      offset
    });
    
    // 格式化数据
    const formattedCars = cars.map(car => {
      const carData = car.toJSON();
      // 找到封面图
      const coverImage = carData.images?.find(img => img.image_type === 1);
      return {
        ...carData,
        cover_image: formatImageUrl(coverImage?.image_url || ''),
        images: carData.images?.map(img => ({
          ...img,
          image_url: formatImageUrl(img.image_url)
        })) || []
      };
    });
    
    return successResponse(res, {
      list: formattedCars,
      total: count,
      page: Number(page),
      limit: pageLimit
    }, '获取成功');
  } catch (error) {
    console.error('获取车辆列表失败:', error);
    return errorResponse(res, -1, '获取车辆列表失败，请重试');
  }
});

// 搜索车辆
router.get('/search', async (req, res) => {
  try {
    const { keyword, page = 1, limit = 10 } = req.query;
    
    if (!keyword) {
      return errorResponse(res, -2, '搜索关键词不能为空');
    }
    
    // 构建搜索条件
    const where = {
      status: 1,
      [Op.or]: [
        { name: { [Op.like]: `%${keyword}%` } },
        { brand: { [Op.like]: `%${keyword}%` } },
        { series: { [Op.like]: `%${keyword}%` } }
      ]
    };
    
    // 获取分页参数
    const { offset, limit: pageLimit } = handlePagination(page, limit);
    
    // 查询车辆
    const { count, rows: cars } = await Car.findAndCountAll({
      where,
      attributes: [
        'id', 'name', 'brand', 'series', 'type', 'price', 'price_new',
        'mileage', 'gearbox', 'year', 'fuel_type', 'color', 'description'
      ],
      include: [{
        model: CarImage,
        as: 'images', // 添加as关键字
        attributes: ['id', 'car_id', 'image_url', 'image_type', 'sort'],
        order: [['sort', 'ASC']] // 使用sort而不是order
      }],
      order: [['id', 'DESC']],
      limit: pageLimit,
      offset
    });
    
    // 格式化数据
    const formattedCars = cars.map(car => {
      const carData = car.toJSON();
      // 找到封面图
      const coverImage = carData.images?.find(img => img.image_type === 1) || carData.images?.[0];
      return {
        ...carData,
        cover_image: formatImageUrl(coverImage?.image_url || ''),
        images: carData.images?.map(img => ({
          ...img,
          image_url: formatImageUrl(img.image_url)
        })) || []
      };
    });
    
    return successResponse(res, {
      list: formattedCars,
      total: count,
      page: Number(page),
      limit: pageLimit
    }, '搜索成功');
  } catch (error) {
    console.error('搜索车辆失败:', error);
    return errorResponse(res, -1, '搜索车辆失败，请重试');
  }
});

// 获取车辆详情
router.get('/detail/:id', async (req, res) => {
  try {
    const carId = Number(req.params.id);
    
    // 验证carId是否为有效数字
    if (isNaN(carId) || carId <= 0) {
      return errorResponse(res, -100, '无效的车辆ID');
    }
    
    // 最基本的查询，只获取车辆信息
    const carResult = await sequelize.query(
      'SELECT * FROM cars WHERE id = ? AND status = 1',
      { replacements: [carId], type: sequelize.QueryTypes.SELECT }
    );
    
    if (carResult.length === 0) {
      return errorResponse(res, -101, '车辆不存在');
    }
    
    const car = carResult[0];
    
    // 单独查询图片信息
    const imagesResult = await sequelize.query(
      'SELECT * FROM car_images WHERE car_id = ? ORDER BY sort ASC',
      { replacements: [carId], type: sequelize.QueryTypes.SELECT }
    );
    
    // 图片类型映射
    const imageTypeMap = {
      0: 'exterior', // 0表示普通图片，这里假设为外观图
      1: 'exterior'  // 1表示主图，也归类为外观图
    };
    
    // 格式化图片数据
    const images = {
      exterior: [],
      interior: [],
      detail: []
    };
    
    let coverImage = '';
    
    imagesResult.forEach(img => {
      const imageType = imageTypeMap[img.image_type] || 'exterior';
      const imageUrl = formatImageUrl(img.image_url);
      images[imageType].push({
        url: imageUrl,
        type: imageType
      });
      
      // 设置封面图
      if (img.image_type === 1) {
        coverImage = imageUrl;
      }
    });
    
    // 如果没有封面图，使用第一张图作为封面
    if (!coverImage && imagesResult.length > 0) {
      coverImage = formatImageUrl(imagesResult[0].image_url);
    }
    
    // 构建返回数据
    const result = {
      ...car,
      cover_image: coverImage,
      images: images,
      // 添加前端需要的额外字段
      engine: '2.0T涡轮增压',
      transmission: car.gearbox, // 映射为前端期望的字段名
      emission: '国VI',
      color_num: '#FFFFFF',
      price_num: car.price,
      discount_num: 0
    };
    
    return successResponse(res, result, '获取成功');
  } catch (error) {
    console.error('获取车辆详情失败:', error);
    return errorResponse(res, -1, '获取车辆详情失败，请重试');
  }
});

// 获取热门品牌列表
router.get('/brands', async (req, res) => {
  try {
    const brands = await Car.findAll({
      where: { status: 1 },
      attributes: ['brand'],
      group: ['brand'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('id')), 'DESC']],
      limit: 10
    });
    
    return successResponse(res, brands.map(item => item.brand), '获取成功');
  } catch (error) {
    console.error('获取品牌列表失败:', error);
    return errorResponse(res, -1, '获取品牌列表失败，请重试');
  }
});

// 获取车辆类型列表
router.get('/types', async (req, res) => {
  try {
    const types = await Car.findAll({
      where: { status: 1 },
      attributes: ['type'],
      group: ['type']
    });
    
    return successResponse(res, types.map(item => item.type), '获取成功');
  } catch (error) {
    console.error('获取车辆类型失败:', error);
    return errorResponse(res, -1, '获取车辆类型失败，请重试');
  }
});

// 获取品牌下的车系列表
// 获取车系列表
router.get('/series', async (req, res) => {
  try {
    const { brand } = req.query;
    console.log('接收到的品牌参数:', brand);
    
    if (!brand) {
      return errorResponse(res, -2, '请提供品牌参数');
    }
    
    const seriesList = await Car.findAll({
      where: { status: 1, brand },
      attributes: ['series'],
      group: ['series'],
      order: [[Sequelize.fn('COUNT', Sequelize.col('id')), 'DESC']]
    });
    
    console.log('查询到的车系列表:', seriesList);
    const result = seriesList.map(item => item.series);
    console.log('返回的车系列表:', result);
    return successResponse(res, result, '获取成功');
  } catch (error) {
    console.error('获取车系列表失败:', error);
    return errorResponse(res, -1, '获取车系列表失败，请重试');
  }
});

// 车辆评估接口
router.post('/evaluate', async (req, res) => {
  try {
    const {
      brand,
      series,
      year,
      mileage,
      licensePlate,
      contactPhone,
      contactName,
      carCondition,
      accidentHistory,
      maintenanceHistory,
      description,
      images
    } = req.body;
    
    // 验证必填参数
    if (!brand || !series || !year || !mileage || !contactPhone || !contactName) {
      return errorResponse(res, -2, '请提供完整的评估信息');
    }
    
    // 计算评估价格
    const basePrice = 150000; // 基础价格
    const yearDiscount = (new Date().getFullYear() - parseInt(year)) * 8000; // 年份折扣
    const mileageDiscount = parseFloat(mileage) * 5000; // 里程折扣
    let conditionDiscount = 0;
    
    // 车况折扣
    if (carCondition === 'excellent') {
      conditionDiscount = -5000;
    } else if (carCondition === 'good') {
      conditionDiscount = 0;
    } else if (carCondition === 'normal') {
      conditionDiscount = 5000;
    } else if (carCondition === 'poor') {
      conditionDiscount = 15000;
    }
    
    // 事故历史折扣
    const accidentDiscount = accidentHistory === 'yes' ? 20000 : 0;
    
    // 保养记录折扣
    let maintenanceDiscount = 0;
    if (maintenanceHistory === 'complete') {
      maintenanceDiscount = -3000;
    } else if (maintenanceHistory === 'partial') {
      maintenanceDiscount = 3000;
    } else if (maintenanceHistory === 'none') {
      maintenanceDiscount = 8000;
    }
    
    const finalPrice = Math.max(10000, basePrice - yearDiscount - mileageDiscount + conditionDiscount + accidentDiscount + maintenanceDiscount);
    const estimatedPrice = finalPrice / 10000; // 转换为万元
    
    // 保存评估记录到数据库
    const evaluation = await Evaluation.create({
      user_id: req.user?.id || null, // 如果用户已登录则保存用户ID
      brand,
      series,
      year: parseInt(year),
      mileage: parseFloat(mileage),
      license_plate: licensePlate,
      contact_name: contactName,
      contact_phone: contactPhone,
      car_condition: carCondition,
      accident_history: accidentHistory,
      maintenance_history: maintenanceHistory,
      description,
      estimated_price: estimatedPrice,
      images: images || []
    });
    
    // 返回评估结果
    return successResponse(res, {
      estimatedPrice: estimatedPrice.toFixed(2),
      evaluationId: evaluation.id,
      message: '评估成功'
    }, '评估成功');
  } catch (error) {
    console.error('车辆评估失败:', error);
    return errorResponse(res, -1, '车辆评估失败，请重试');
  }
});

module.exports = router;