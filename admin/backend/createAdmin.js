// 创建管理员账户脚本
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');

dotenv.config();

async function createAdmin() {
  let tempPool = null;
  let pool = null;
  
  try {
    const dbName = process.env.DB_NAME || 'miniprogram_db';
    
    // 创建临时连接（不指定数据库）
    tempPool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    }).promise();
    
    // 先创建数据库（如果不存在）
    await tempPool.execute(`CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`数据库 ${dbName} 已创建或已存在`);
    
    // 关闭临时连接
    await tempPool.end();
    tempPool = null;
    
    // 创建带数据库的连接
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    }).promise();
    
    // 直接创建表（如果不存在）
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        email VARCHAR(100) NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log('创建了admins表（或表已存在）');

    // 检查是否已存在admin用户
    const [existingAdmins] = await pool.execute('SELECT * FROM admins WHERE username = ?', ['admin']);
    if (existingAdmins.length === 0) {
      // 密码加密
      const hashedPassword = await bcrypt.hash('admin123', 10);
      // 创建管理员账户
      await pool.execute('INSERT INTO admins (username, password, email) VALUES (?, ?, ?)', ['admin', hashedPassword, 'admin@example.com']);
      console.log('成功创建管理员账户:');
      console.log('用户名: admin');
      console.log('密码: admin123');
      console.log('邮箱: admin@example.com');
    } else {
      console.log('管理员账户已存在:');
      console.log('用户名: admin');
    }
  } catch (error) {
    console.error('创建管理员账户失败:', error);
  } finally {
    // 关闭连接
    if (tempPool) {
      try {
        await tempPool.end();
      } catch (e) {
        // 忽略关闭连接的错误
      }
    }
    if (pool) {
      try {
        await pool.end();
      } catch (e) {
        // 忽略关闭连接的错误
      }
    }
    process.exit();
  }
}

createAdmin();