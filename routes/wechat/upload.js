const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');

// 创建上传目录
const uploadDir = path.join(__dirname, '..', 'uploads');
fs.ensureDirSync(uploadDir);

// 配置multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  }
});

// 文件过滤
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  
  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('只允许上传图片文件（jpg、jpeg、png、gif）'));
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: fileFilter
});

// 模拟JWT验证中间件
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.json({
      code: -3,
      message: '未授权，请先登录'
    });
  }
  // 模拟验证成功
  next();
};

// 上传单个图片
router.post('/image', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.json({
        code: -2,
        message: '请选择要上传的文件'
      });
    }
    
    // 构建文件URL
    const fileUrl = `/uploads/${req.file.filename}`;
    
    res.json({
      code: 0,
      message: '上传成功',
      data: {
        url: fileUrl,
        filename: req.file.filename,
        size: req.file.size,
        type: req.file.mimetype
      }
    });
  } catch (error) {
    console.error('上传失败:', error);
    res.json({
      code: -1,
      message: error.message || '上传失败'
    });
  }
});

// 上传多张图片
router.post('/images', upload.array('images', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.json({
        code: -2,
        message: '请选择要上传的文件'
      });
    }
    
    // 构建文件URL列表
    const fileUrls = req.files.map(file => ({
      url: `/uploads/${file.filename}`,
      filename: file.filename,
      size: file.size,
      type: file.mimetype
    }));
    
    res.json({
      code: 0,
      message: '上传成功',
      data: fileUrls
    });
  } catch (error) {
    console.error('上传失败:', error);
    res.json({
      code: -1,
      message: error.message || '上传失败'
    });
  }
});

module.exports = router;