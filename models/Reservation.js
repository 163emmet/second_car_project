const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Reservation = sequelize.define('Reservation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '预约ID'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '用户ID'
  },
  car_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '车辆ID'
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '联系人姓名'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '联系电话'
  },
  reservation_time: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: '预约时间'
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'pending',
    comment: '状态：pending待确认，confirmed已确认，cancelled已取消'
  },
  remark: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: '备注信息'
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
  tableName: 'reservations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      name: 'idx_user_id',
      fields: ['user_id']
    },
    {
      name: 'idx_car_id',
      fields: ['car_id']
    },
    {
      name: 'idx_status',
      fields: ['status']
    },
    {
      name: 'idx_reservation_time',
      fields: ['reservation_time']
    }
  ]
});

module.exports = Reservation;