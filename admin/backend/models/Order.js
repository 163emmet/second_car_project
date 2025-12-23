const db = require('../config/db');

class Order {
  // 获取所有订单
  static async getAllOrders() {
    const [rows] = await db.query(`
      SELECT o.*, u.nickname as user_nickname, u.phone as user_phone, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN cars c ON o.car_id = c.id
      ORDER BY o.created_at DESC
    `);
    return rows;
  }

  // 根据ID获取订单
  static async getOrderById(id) {
    const [rows] = await db.query(`
      SELECT o.*, u.nickname as user_nickname, u.phone as user_phone, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN cars c ON o.car_id = c.id
      WHERE o.id = ?
    `, [id]);
    return rows[0];
  }

  // 根据用户ID获取订单
  static async getOrdersByUserId(userId) {
    const [rows] = await db.query(`
      SELECT o.*, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM orders o
      JOIN cars c ON o.car_id = c.id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
    `, [userId]);
    return rows;
  }

  // 根据状态获取订单
  static async getOrdersByStatus(status) {
    const [rows] = await db.query(`
      SELECT o.*, u.nickname as user_nickname, u.phone as user_phone, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN cars c ON o.car_id = c.id
      WHERE o.status = ?
      ORDER BY o.created_at DESC
    `, [status]);
    return rows;
  }

  // 更新订单状态
  static async updateOrderStatus(id, status) {
    const [result] = await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
    return result.affectedRows > 0;
  }

  // 删除订单
  static async deleteOrder(id) {
    const [result] = await db.query('DELETE FROM orders WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Order;