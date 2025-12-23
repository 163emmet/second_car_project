const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Model = sequelize.define('Model', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '型号ID'
  },
  brand_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '品牌ID（外键）'
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '型号名称'
  },
  status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    defaultValue: 1,
    comment: '状态：1启用，0禁用'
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
  tableName: 'models',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      name: 'idx_brand_id',
      fields: ['brand_id']
    },
    {
      name: 'idx_name',
      fields: ['name']
    },
    {
      name: 'idx_status',
      fields: ['status']
    }
  ]
});

module.exports = Model;
