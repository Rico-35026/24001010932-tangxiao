/**
 * 姓名：唐笑（tangxiao） | 学号：24001010932 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 数据库连接池：凭据统一读取 backend/.env，不在代码中硬编码
 */
const tang_path = require('path');
const tang_dotenv = require('dotenv');
const tang_mysql = require('mysql2/promise');

tang_dotenv.config({ path: tang_path.join(__dirname, '..', '.env') });

const tang_pool = tang_mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = tang_pool;
