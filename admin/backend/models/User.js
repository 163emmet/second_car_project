const db = require('../config/db');
const bcrypt = require('bcrypt');

class User {
  // 获取所有用户
  static async getAllUsers() {
    const query = 'SELECT id, openid, phone, nickname, avatar, gender, real_name, address, created_at, updated_at FROM users ORDER BY id DESC';
    const [users] = await db.execute(query);
    return users;
  }

  // 根据ID获取用户
  static async getUserById(id) {
    const [rows] = await db.query('SELECT id, openid, phone, nickname, avatar, gender, real_name, address, created_at, updated_at FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  // 创建用户
  static async createUser(userData) {
    // 为所有可能的undefined参数提供默认值
    const nickname = userData.nickname || null;
    const avatar = userData.avatar || null;
    const gender = userData.gender !== undefined ? userData.gender : null;
    const real_name = userData.real_name || null;
    const address = userData.address || null;
    const phone = userData.phone || null;
    const password = userData.password;
    
    // 如果提供了密码（包括空字符串），需要进行加密
    let hashedPassword = null;
    if (password !== undefined && password !== null) {
      hashedPassword = await bcrypt.hash(password, 10);
    }
    
    // 生成当前时间戳，格式化为MySQL datetime格式
    const now = new Date();
    const formattedDate = now.toISOString().slice(0, 19).replace('T', ' ');
    
    const query = `
      INSERT INTO users (nickname, avatar, gender, real_name, address, phone, password, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const values = [nickname, avatar, gender, real_name, address, phone, hashedPassword, formattedDate, formattedDate];
    const [result] = await db.execute(query, values);
    
    return result.insertId;
  }

  // 更新用户
  static async updateUser(id, userData) {
    // 动态构建更新语句
    const fields = [];
    const values = [];
    
    // 添加要更新的字段
    if (userData.nickname !== undefined) {
      fields.push('nickname = ?');
      values.push(userData.nickname);
    }
    
    if (userData.avatar !== undefined) {
      fields.push('avatar = ?');
      values.push(userData.avatar);
    }
    
    if (userData.gender !== undefined) {
      fields.push('gender = ?');
      values.push(userData.gender);
    }
    
    if (userData.real_name !== undefined) {
      fields.push('real_name = ?');
      values.push(userData.real_name);
    }
    
    if (userData.address !== undefined) {
      fields.push('address = ?');
      values.push(userData.address);
    }
    
    if (userData.phone !== undefined) {
      fields.push('phone = ?');
      values.push(userData.phone);
    }
    
    // 如果提供了密码，更新密码
    if (userData.password !== undefined) {
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      fields.push('password = ?');
      values.push(hashedPassword);
    }
    
    // 添加更新时间
    fields.push('updated_at = NOW()');
    
    // 确保至少有一个字段要更新
    if (fields.length === 1) { // 只有updated_at的情况
      return this.getUserById(id);
    }
    
    // 添加WHERE条件的参数
    values.push(id);
    
    // 执行更新
    await db.execute(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return this.getUserById(id);
  }

  // 删除用户
  static async deleteUser(id) {
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = User;