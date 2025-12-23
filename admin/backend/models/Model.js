const db = require('../config/db');

class Model {
  // 获取所有型号
  static async getAllModels() {
    const [rows] = await db.query(
      'SELECT m.*, b.name as brand_name FROM models m LEFT JOIN brands b ON m.brand_id = b.id ORDER BY m.id DESC'
    );
    return rows;
  }

  // 根据ID获取型号
  static async getModelById(id) {
    const [rows] = await db.query(
      'SELECT m.*, b.name as brand_name FROM models m LEFT JOIN brands b ON m.brand_id = b.id WHERE m.id = ?',
      [id]
    );
    return rows[0];
  }

  // 根据品牌ID获取型号列表
  static async getModelsByBrandId(brandId) {
    const [rows] = await db.query('SELECT * FROM models WHERE brand_id = ? ORDER BY name ASC', [brandId]);
    return rows;
  }

  // 创建型号
  static async createModel(modelData) {
    const { brand_id, name, status = 1 } = modelData;
    const [result] = await db.query(
      'INSERT INTO models (brand_id, name, status) VALUES (?, ?, ?)',
      [brand_id, name, status]
    );
    return this.getModelById(result.insertId);
  }

  // 更新型号
  static async updateModel(id, modelData) {
    const { brand_id, name, status } = modelData;
    await db.query(
      'UPDATE models SET brand_id = ?, name = ?, status = ? WHERE id = ?',
      [brand_id, name, status, id]
    );
    return this.getModelById(id);
  }

  // 删除型号
  static async deleteModel(id) {
    const [result] = await db.query('DELETE FROM models WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Model;