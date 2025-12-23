const db = require('../config/db');

class Favorite {
  // 获取所有收藏
  static async getAllFavorites() {
    const [rows] = await db.query(`
      SELECT f.*, u.nickname as user_nickname, u.phone as user_phone, c.name as car_name, c.brand as car_brand
      FROM favorites f
      JOIN users u ON f.user_id = u.id
      JOIN cars c ON f.car_id = c.id
      ORDER BY f.created_at DESC
    `);
    return rows;
  }

  // 根据ID获取收藏
  static async getFavoriteById(id) {
    const [rows] = await db.query(`
      SELECT f.*, u.nickname as user_nickname, u.phone as user_phone, c.name as car_name, c.brand as car_brand
      FROM favorites f
      JOIN users u ON f.user_id = u.id
      JOIN cars c ON f.car_id = c.id
      WHERE f.id = ?
    `, [id]);
    return rows[0];
  }

  // 根据用户ID获取收藏
  static async getFavoritesByUserId(userId) {
    const [rows] = await db.query(`
      SELECT f.*, c.name as car_name, c.brand as car_brand, c.main_image as car_image
      FROM favorites f
      JOIN cars c ON f.car_id = c.id
      WHERE f.user_id = ?
      ORDER BY f.created_at DESC
    `, [userId]);
    return rows;
  }

  // 根据车辆ID获取收藏
  static async getFavoritesByCarId(carId) {
    const [rows] = await db.query(`
      SELECT f.*, u.nickname as user_nickname, u.phone as user_phone
      FROM favorites f
      JOIN users u ON f.user_id = u.id
      WHERE f.car_id = ?
      ORDER BY f.created_at DESC
    `, [carId]);
    return rows;
  }

  // 删除收藏
  static async deleteFavorite(id) {
    const [result] = await db.query('DELETE FROM favorites WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Favorite;