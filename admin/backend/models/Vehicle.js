const db = require('../config/db');

class Vehicle {
  // 获取所有车辆
  static async getAllVehicles() {
    const [rows] = await db.query('SELECT * FROM cars ORDER BY id DESC');
    // 数据库中没有detail_images字段，直接返回
    return rows;
  }

  // 根据ID获取车辆
  static async getVehicleById(id) {
    const [rows] = await db.query('SELECT * FROM cars WHERE id = ?', [id]);
    return rows[0];
  }

  // 创建车辆
  static async createVehicle(vehicleData) {
    const {
      name, brand, series, year, price, price_new, mileage, location,
      age, gearbox, fuel_type, displacement, emission_standard, color,
      body_type, description, main_image, status, is_recommend
    } = vehicleData;
    
    const [result] = await db.query(
      `INSERT INTO cars (
        name, brand, series, year, price, price_new, mileage, location,
        age, gearbox, fuel_type, displacement, emission_standard, color,
        body_type, description, main_image, status, is_recommend
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name, brand, series, year, price, price_new, mileage, location,
        age, gearbox, fuel_type, displacement, emission_standard, color,
        body_type, description, main_image, status, is_recommend
      ]
    );
    
    return this.getVehicleById(result.insertId);
  }

  // 更新车辆
  static async updateVehicle(id, vehicleData) {
    const {
      name, brand, series, year, price, price_new, mileage, location,
      age, gearbox, fuel_type, displacement, emission_standard, color,
      body_type, description, main_image, status, is_recommend
    } = vehicleData;
    
    await db.query(
      `UPDATE cars SET 
        name = ?, brand = ?, series = ?, year = ?, price = ?, price_new = ?, mileage = ?, location = ?, 
        age = ?, gearbox = ?, fuel_type = ?, displacement = ?, emission_standard = ?, color = ?, body_type = ?, 
        description = ?, main_image = ?, status = ?, is_recommend = ? 
      WHERE id = ?`,
      [
        name, brand, series, year, price, price_new, mileage, location,
        age, gearbox, fuel_type, displacement, emission_standard, color,
        body_type, description, main_image, status, is_recommend, id
      ]
    );
    
    return this.getVehicleById(id);
  }

  // 删除车辆
  static async deleteVehicle(id) {
    // 直接删除车辆记录
    const [result] = await db.query('DELETE FROM cars WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Vehicle;