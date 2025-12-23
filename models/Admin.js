const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcrypt');

const Admin = sequelize.define('Admin', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    comment: '管理员ID'
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    comment: '管理员用户名'
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: '密码（哈希后）'
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,
    comment: '邮箱'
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
  tableName: 'admins',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      name: 'idx_username',
      fields: ['username']
    },
    {
      name: 'idx_email',
      fields: ['email']
    }
  ]
});

// 密码哈希钩子
Admin.beforeCreate(async (admin) => {
  if (admin.password) {
    const hashedPassword = await bcrypt.hash(admin.password, 10);
    admin.password = hashedPassword;
  }
});

Admin.beforeUpdate(async (admin) => {
  if (admin.changed('password')) {
    const hashedPassword = await bcrypt.hash(admin.password, 10);
    admin.password = hashedPassword;
  }
});

// 实例方法：验证密码
Admin.prototype.verifyPassword = async function (password) {
  if (!this.password) {
    return null;
  }
  const isPasswordValid = await bcrypt.compare(password, this.password);
  if (isPasswordValid) {
    // 返回不包含密码的管理员信息
    const { password, ...adminWithoutPassword } = this.dataValues;
    return adminWithoutPassword;
  }
  return null;
};

// 类方法：通过用户名查找管理员
Admin.getAdminByUsername = async function (username) {
  return await this.findOne({ where: { username } });
};

module.exports = Admin;
