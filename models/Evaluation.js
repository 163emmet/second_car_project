const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Evaluation = sequelize.define('Evaluation', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      comment: '评估记录ID'
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: '用户ID（可选，未登录用户也可评估）'
    },
    brand: {
      type: DataTypes.STRING(50),
      allowNull: false,
      comment: '车辆品牌'
    },
    series: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: '车型系列'
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: false,
      comment: '上牌年份'
    },
    mileage: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: '行驶里程（万公里）'
    },
    license_plate: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: '车牌号'
    },
    contact_name: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: '联系人姓名'
    },
    contact_phone: {
      type: DataTypes.STRING(20),
      allowNull: false,
      comment: '联系电话'
    },
    car_condition: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'normal',
      comment: '车况：excellent(极好), good(良好), normal(一般), poor(较差)'
    },
    accident_history: {
      type: DataTypes.STRING(10),
      allowNull: false,
      defaultValue: 'no',
      comment: '事故历史：yes(有), no(无)'
    },
    maintenance_history: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'complete',
      comment: '保养记录：complete(齐全), partial(部分), none(无)'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: '车辆描述'
    },
    estimated_price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      comment: '评估价格（万元）'
    },
    images: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: '上传的图片URL列表（JSON格式）'
    },
    status: {
      type: DataTypes.TINYINT,
      allowNull: false,
      defaultValue: 1,
      comment: '状态：1有效，2无效'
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
    tableName: 'evaluations',
    timestamps: true,
    underscored: true
  });

module.exports = Evaluation;
