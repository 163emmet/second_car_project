const db = require('../config/db');

class Brand {
  // 获取所有品牌
  static async getAllBrands() {
    const [rows] = await db.query('SELECT * FROM brands ORDER BY id DESC');
    return rows;
  }

  // 根据ID获取品牌
  static async getBrandById(id) {
    const [rows] = await db.query('SELECT * FROM brands WHERE id = ?', [id]);
    return rows[0];
  }

  // 创建品牌
  static async createBrand(brandData) {
    const { name, logo, status = 1 } = brandData;
    const [result] = await db.query(
      'INSERT INTO brands (name, logo, status) VALUES (?, ?, ?)',
      [name, logo, status]
    );
    return this.getBrandById(result.insertId);
  }

  // 更新品牌
  static async updateBrand(id, brandData) {
    const { name, logo, status } = brandData;
    await db.query(
      'UPDATE brands SET name = ?, logo = ?, status = ? WHERE id = ?',
      [name, logo, status, id]
    );
    return this.getBrandById(id);
  }

  // 删除品牌
  static async deleteBrand(id) {
    const [result] = await db.query('DELETE FROM brands WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Brand;