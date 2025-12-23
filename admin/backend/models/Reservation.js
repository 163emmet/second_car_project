const db = require('../config/db');

class Reservation {
  // 获取所有预约
  static async getAllReservations() {
    const [rows] = await db.query(`
      SELECT r.*, u.nickname as user_nickname, u.phone as user_phone, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM reservations r
      JOIN users u ON r.user_id = u.id
      JOIN cars c ON r.car_id = c.id
      ORDER BY r.created_at DESC
    `);
    return rows;
  }

  // 根据ID获取预约
  static async getReservationById(id) {
    const [rows] = await db.query(`
      SELECT r.*, u.nickname as user_nickname, u.phone as user_phone, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM reservations r
      JOIN users u ON r.user_id = u.id
      JOIN cars c ON r.car_id = c.id
      WHERE r.id = ?
    `, [id]);
    return rows[0];
  }

  // 根据用户ID获取预约
  static async getReservationsByUserId(userId) {
    const [rows] = await db.query(`
      SELECT r.*, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM reservations r
      JOIN cars c ON r.car_id = c.id
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `, [userId]);
    return rows;
  }

  // 根据车辆ID获取预约
  static async getReservationsByCarId(carId) {
    const [rows] = await db.query(`
      SELECT r.*, u.nickname as user_nickname, u.phone as user_phone
      FROM reservations r
      JOIN users u ON r.user_id = u.id
      WHERE r.car_id = ?
      ORDER BY r.created_at DESC
    `, [carId]);
    return rows;
  }

  // 根据状态获取预约
  static async getReservationsByStatus(status) {
    const [rows] = await db.query(`
      SELECT r.*, u.nickname as user_nickname, u.phone as user_phone, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM reservations r
      JOIN users u ON r.user_id = u.id
      JOIN cars c ON r.car_id = c.id
      WHERE r.status = ?
      ORDER BY r.created_at DESC
    `, [status]);
    return rows;
  }

  // 更新预约状态
  static async updateReservationStatus(id, status) {
    const [result] = await db.query('UPDATE reservations SET status = ? WHERE id = ?', [status, id]);
    return result.affectedRows > 0;
  }

  // 删除预约
  static async deleteReservation(id) {
    const [result] = await db.query('DELETE FROM reservations WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Reservation;