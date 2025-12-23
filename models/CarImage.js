const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CarImage = sequelize.define('CarImage', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '图片ID'
  },
  car_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '车辆ID'
  },
  image_url: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: '图片URL'
  },
  image_type: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '图片类型：0普通图片，1主图'
  },
  sort: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '排序权重'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: '创建时间'
  }
}, {
  tableName: 'car_images',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      name: 'idx_car_id',
      fields: ['car_id']
    }
  ]
});

module.exports = CarImage;