const db = require('../config/db');
const bcrypt = require('bcrypt');

class Admin {
  static async getAllAdmins() {
    const sql = 'SELECT * FROM admins';
    const [rows] = await db.execute(sql);
    return rows;
  }

  static async getAdminById(id) {
    const sql = 'SELECT * FROM admins WHERE id = ?';
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
  }

  static async getAdminByUsername(username) {
    const sql = 'SELECT * FROM admins WHERE username = ?';
    const [rows] = await db.execute(sql, [username]);
    return rows[0];
  }

  static async createAdmin(adminData) {
    const { username, password, email } = adminData;
    // 密码加密
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = 'INSERT INTO admins (username, password, email) VALUES (?, ?, ?)';
    const [result] = await db.execute(sql, [username, hashedPassword, email]);
    return this.getAdminById(result.insertId);
  }

  static async updateAdmin(id, adminData) {
    const { username, email } = adminData;
    let sql = 'UPDATE admins SET username = ?, email = ?';
    const params = [username, email];

    // 如果提供了密码，则更新密码
    if (adminData.password) {
      const hashedPassword = await bcrypt.hash(adminData.password, 10);
      sql += ', password = ?';
      params.push(hashedPassword);
    }

    sql += ' WHERE id = ?';
    params.push(id);

    const [result] = await db.execute(sql, params);
    return result.affectedRows > 0;
  }

  static async deleteAdmin(id) {
    const sql = 'DELETE FROM admins WHERE id = ?';
    const [result] = await db.execute(sql, [id]);
    return result.affectedRows > 0;
  }

  // 验证密码
  static async verifyPassword(username, password) {
    const admin = await this.getAdminByUsername(username);
    if (!admin) {
      return null;
    }

    // 检查密码哈希是否存在
    if (!admin.password) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, admin.password);
    if (isPasswordValid) {
      // 返回不包含密码的管理员信息
      const { password, ...adminWithoutPassword } = admin;
      return adminWithoutPassword;
    }

    return null;
  }
}

module.exports = Admin;