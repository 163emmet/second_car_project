const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Car = sequelize.define('Car', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '车辆ID'
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: '车辆名称'
  },
  brand: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '品牌'
  },
  series: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '车系'
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '年份'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '售价（万元）'
  },
  price_new: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '新车价格（万元）'
  },
  mileage: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '行驶里程（万公里）'
  },
  location: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '所在地'
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '车龄（年）'
  },
  gearbox: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '变速箱类型'
  },
  fuel_type: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '燃料类型'
  },
  displacement: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '排量'
  },
  emission_standard: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '排放标准'
  },
  color: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '颜色'
  },
  body_type: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '车身类型'
  },
  vin: {
    type: DataTypes.STRING(50),
    allowNull: true,
    unique: true,
    comment: '车辆识别码'
  },
  license_date: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '上牌日期'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: '车辆描述'
  },
  features: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: '车辆配置（JSON格式）'
  },
  main_image: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: '主图片URL'
  },
  views: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '浏览次数'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态：1在售，0已售'
  },
  is_recommend: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '是否推荐：1是，0否'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: '创建时间'
  },
  updated_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    onUpdate: DataTypes.NOW,
    comment: '更新时间'
  }
}, {
  tableName: 'cars',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      name: 'idx_brand_series',
      fields: ['brand', 'series']
    },
    {
      name: 'idx_price',
      fields: ['price']
    },
    {
      name: 'idx_year',
      fields: ['year']
    },
    {
      name: 'idx_location',
      fields: ['location']
    },
    {
      name: 'idx_status',
      fields: ['status']
    }
  ]
});

module.exports = Car;