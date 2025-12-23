const sequelize = require('../config/database');

// 导入所有模型
const User = require('./User');
const Car = require('./Car');
const CarImage = require('./CarImage');
const Favorite = require('./Favorite');
const Reservation = require('./Reservation');
const Order = require('./Order');
const Chat = require('./Chat');
const CarReport = require('./CarReport');
const Evaluation = require('./Evaluation');
// 管理系统模型
const Admin = require('./Admin');
const Brand = require('./Brand');
const Model = require('./Model');


// 定义模型之间的关系
// 车辆和图片的关系
Car.hasMany(CarImage, {
  foreignKey: 'car_id',
  as: 'images'
});
CarImage.belongsTo(Car, {
  foreignKey: 'car_id',
  as: 'car'
});

// 用户和收藏的关系
User.hasMany(Favorite, {
  foreignKey: 'user_id',
  as: 'favorites'
});
Favorite.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// 收藏和车辆的关系
Favorite.belongsTo(Car, {
  foreignKey: 'car_id',
  as: 'car'
});
Car.hasMany(Favorite, {
  foreignKey: 'car_id',
  as: 'favorites'
});

// 用户和预约的关系
User.hasMany(Reservation, {
  foreignKey: 'user_id',
  as: 'reservations'
});
Reservation.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// 预约和车辆的关系
Reservation.belongsTo(Car, {
  foreignKey: 'car_id',
  as: 'car'
});
Car.hasMany(Reservation, {
  foreignKey: 'car_id',
  as: 'reservations'
});

// 用户和订单的关系
User.hasMany(Order, {
  foreignKey: 'user_id',
  as: 'orders'
});
Order.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// 订单和车辆的关系
Order.belongsTo(Car, {
  foreignKey: 'car_id',
  as: 'car'
});
Car.hasMany(Order, {
  foreignKey: 'car_id',
  as: 'orders'
});

// 用户和聊天的关系
User.hasMany(Chat, {
  foreignKey: 'user_id',
  as: 'chats'
});
Chat.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// 车辆报告和车辆的关系
Car.hasOne(CarReport, {
  foreignKey: 'car_id',
  as: 'report'
});
CarReport.belongsTo(Car, {
  foreignKey: 'car_id',
  as: 'car'
});

// 用户和评估记录的关系（可选，因为未登录用户也可以评估）
User.hasMany(Evaluation, {
  foreignKey: 'user_id',
  as: 'evaluations'
});
Evaluation.belongsTo(User, {
  foreignKey: 'user_id',
  as: 'user'
});

// 同步模型到数据库
sequelize.sync({ force: false })
  .then(() => {
    console.log('数据库表结构同步完成');
  })
  .catch(err => {
    console.error('数据库表结构同步失败:', err);
    process.exit(1);
  });

// 定义管理系统模型之间的关系
// 品牌和型号的关系
Brand.hasMany(Model, {
  foreignKey: 'brand_id',
  as: 'models'
});
Model.belongsTo(Brand, {
  foreignKey: 'brand_id',
  as: 'brand'
});

// 导出所有模型
module.exports = {
  User,
  Car,
  CarImage,
  Favorite,
  Reservation,
  Order,
  Chat,
  CarReport,
  Evaluation,
  // 管理系统模型
  Admin,
  Brand,
  Model,
  sequelize
};
