require('dotenv').config();

var mysql = require('mysql2/promise');

// 创建 MySQL 连接池，所有 model 都通过它访问数据库。
var pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'zakoinn',
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  charset: 'utf8mb4_0900_ai_ci'
});

module.exports = pool;
