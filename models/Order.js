const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '订单ID'
  },
  order_no: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: '订单编号'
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
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '交易价格（万元）'
  },
  status: {
    type: DataTypes.STRING(20),
    defaultValue: 'pending',
    comment: '订单状态：pending待支付，paid已支付，completed已完成，cancelled已取消'
  },
  payment_method: {
    type: DataTypes.STRING(20),
    allowNull: true,
    comment: '支付方式'
  },
  payment_time: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '支付时间'
  },
  completion_time: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: '完成时间'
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
  tableName: 'orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      name: 'idx_order_no',
      fields: ['order_no']
    },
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
    }
  ]
});

module.exports = Order;