const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Chat = sequelize.define('Chat', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '消息ID'
  },
  session_id: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '会话ID'
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '用户ID'
  },
  car_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: '关联车辆ID'
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: '消息内容'
  },
  is_user: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    comment: '是否用户发送：1是，0否'
  },
  is_read: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '是否已读：1是，0否'
  },
  message_type: {
    type: DataTypes.STRING(20),
    defaultValue: 'text',
    comment: '消息类型：text文本，image图片'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: '发送时间'
  }
}, {
  tableName: 'chats',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
  indexes: [
    {
      name: 'idx_session_id',
      fields: ['session_id']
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
      name: 'idx_created_at',
      fields: ['created_at']
    }
  ]
});

module.exports = Chat;