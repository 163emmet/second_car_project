const db = require('./config/db');
const bcrypt = require('bcrypt');

async function resetAdminPassword() {
  try {
    // 检查admin用户是否存在
    const checkSql = 'SELECT * FROM admins WHERE username = ?';
    const [rows] = await db.execute(checkSql, ['admin']);
    
    if (rows.length > 0) {
      // 用户存在，重置密码
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const updateSql = 'UPDATE admins SET password = ? WHERE username = ?';
      const [result] = await db.execute(updateSql, [hashedPassword, 'admin']);
      
      if (result.affectedRows > 0) {
        console.log('管理员密码重置成功！');
        console.log('用户名: admin');
        console.log('密码: admin123');
      } else {
        console.error('重置密码失败');
      }
    } else {
      // 用户不存在，创建新用户
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const insertSql = 'INSERT INTO admins (username, password, email) VALUES (?, ?, ?)';
      const [result] = await db.execute(insertSql, ['admin', hashedPassword, 'admin@example.com']);
      
      if (result.insertId) {
        console.log('管理员用户创建成功！');
        console.log('用户名: admin');
        console.log('密码: admin123');
      } else {
        console.error('创建管理员用户失败');
      }
    }
  } catch (error) {
    console.error('操作失败:', error);
  } finally {
    // 关闭数据库连接
    process.exit();
  }
}

resetAdminPassword();
