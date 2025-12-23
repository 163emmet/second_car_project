const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CarReport = sequelize.define('CarReport', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '报告ID'
  },
  car_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    comment: '车辆ID'
  },
  report_data: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: '报告数据（JSON格式）'
  },
  damage_level: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: '车辆损伤等级'
  },
  accident_history: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '是否有事故史：1有，0无'
  },
  maintenance_history: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '是否有保养记录：1有，0无'
  },
  is_authentic: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '是否为实车：1是，0否'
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
  tableName: 'car_reports',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      name: 'idx_car_id',
      fields: ['car_id']
    }
  ]
});

module.exports = CarReport;