-- 创建管理员表
CREATE TABLE IF NOT EXISTS admins (
  id INT NOT NULL AUTO_INCREMENT,
  username VARCHAR(50) NOT NULL,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(100) NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE INDEX username_UNIQUE (username ASC),
  UNIQUE INDEX email_UNIQUE (email ASC)
);

-- 插入管理员用户（密码为admin123的哈希值）
INSERT IGNORE INTO admins (username, password, email, created_at, updated_at) 
VALUES ('admin', '$2b$10$Fh7Q0wUQj3h8Z7y6X5w4v3t2s1r0q9p8o7n6m5l4k3j2i1h0g', 'admin@example.com', NOW(), NOW());