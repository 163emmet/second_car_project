const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const { Car, CarImage } = require('../../models');
const { Op } = require('sequelize');

// 创建临时上传目录
const tempUploadDir = path.join(__dirname, '..', 'temp_uploads');
fs.ensureDirSync(tempUploadDir);

// 配置multer用于临时存储
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, tempUploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'temp-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
});



// 图片识别接口
router.post('/car', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        code: -2,
        message: '请上传图片'
      });
    }
    
    // 在实际应用中，这里应该调用图像识别API或模型
    // 例如使用百度AI、阿里云等第三方服务，或者本地训练的模型
    // 这里为了演示，我们将模拟识别到的车型信息，并从数据库中查询类似车辆
    
    // 模拟识别延迟
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // 假设识别API返回了车辆品牌和系列信息（这里模拟）
    // 实际使用时，应该替换为真实的识别API调用
    const recognizedBrand = ['宝马', '奔驰', '奥迪', '特斯拉', '丰田'][Math.floor(Math.random() * 5)];
    
    // 从数据库中查询匹配的车辆
    const cars = await Car.findAll({
      where: {
        brand: recognizedBrand,
        status: 1
      },
      include: [{
        model: CarImage,
        attributes: ['image_url'],
        limit: 1,
        order: [['order', 'ASC']]
      }],
      limit: 2,
      order: [['id', 'DESC']]
    });
    
    // 格式化结果
    const results = cars.map(car => ({
      id: car.id,
      name: car.name,
      brand: car.brand,
      series: car.series,
      year: car.year,
      price: car.price,
      price_new: car.original_price,
      mileage: car.mileage,
      location: '上海', // 实际应该从数据库中获取
      image_urls: car.CarImages?.[0] ? [car.CarImages[0].image_url] : [],
      confidence: parseFloat((0.8 + Math.random() * 0.2).toFixed(2)) // 0.8-1.0的随机置信度
    }));
    
    // 删除临时文件
    fs.unlink(req.file.path).catch(err => {
      console.warn('删除临时文件失败:', err);
    });
    
    res.json({
      code: 0,
      message: '识别成功',
      data: {
        results: results,
        count: results.length
      }
    });
  } catch (error) {
    console.error('识别失败:', error);
    
    // 尝试删除临时文件
    if (req.file) {
      fs.unlink(req.file.path).catch(err => {
        console.warn('删除临时文件失败:', err);
      });
    }
    
    res.json({
      code: -1,
      message: '识别失败，请重试'
    });
  }
});

// 语音识别接口
router.post('/voice', async (req, res) => {
  try {
    const { audio_data } = req.body;
    
    if (!audio_data) {
      return res.json({
        code: -2,
        message: '请上传语音数据'
      });
    }
    
    // 在实际应用中，这里应该调用语音识别API
    // 例如百度AI、讯飞等第三方语音识别服务
    
    // 模拟识别延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 从数据库中获取真实的品牌和系列信息，生成随机的识别结果
    const brands = await Car.findAll({
      attributes: ['brand'],
      group: ['brand'],
      limit: 5
    });
    
    const brandList = brands.map(brand => brand.brand);
    const randomBrand = brandList[Math.floor(Math.random() * brandList.length)] || '宝马';
    
    // 获取该品牌下的系列
    const series = await Car.findAll({
      where: { brand: randomBrand },
      attributes: ['series'],
      group: ['series'],
      limit: 3
    });
    
    const seriesList = series.map(s => s.series);
    const randomSeries = seriesList[Math.floor(Math.random() * seriesList.length)] || '3系';
    
    // 生成识别结果
    const recognizedText = `${randomBrand} ${randomSeries}`;
    
    res.json({
      code: 0,
      message: '识别成功',
      data: {
        text: recognizedText
      }
    });
  } catch (error) {
    console.error('语音识别失败:', error);
    res.json({
      code: -1,
      message: '语音识别失败，请重试'
    });
  }
});

module.exports = router;