import mysql from 'mysql2/promise';
import { config } from '../config/index.js';

// 创建连接池（复用连接，避免频繁建立/销毁）
const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  namedPlaceholders: true,
});

/**
 * 确保目标数据库存在，不存在则自动创建。
 * 数据库名作为标识符，先做白名单校验，防止 SQL 注入。
 */
export async function ensureDatabase() {
  const { host, port, user, password, database } = config.db;

  if (!/^[a-zA-Z0-9_]+$/.test(database)) {
    throw new Error(`非法的数据库名：${database}`);
  }

  // 不带 database 参数连接，此时尚未选中任何库，即使目标库不存在也能连上
  const conn = await mysql.createConnection({ host, port, user, password });
  try {
    const [rows] = await conn.query(
      'SELECT SCHEMA_NAME FROM information_schema.SCHEMATA WHERE SCHEMA_NAME = ?',
      [database],
    );
    if (rows.length === 0) {
      await conn.query(
        `CREATE DATABASE \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
      console.log(`📦 数据库 ${database} 不存在，已自动创建`);
    } else {
      console.log(`📦 数据库 ${database} 已存在`);
    }
  } finally {
    await conn.end();
  }
}

/**
 * 测试数据库连通性
 * @returns {Promise<boolean>} 是否连接成功
 */
export async function testConnection() {
  try {
    const conn = await pool.getConnection();
    await conn.query('SELECT 1');
    conn.release();
    console.log(`✅ 数据库连接成功：${config.db.database}@${config.db.host}:${config.db.port}`);
    return true;
  } catch (err) {
    console.error(`❌ 数据库连接失败：${err.message}`);
    return false;
  }
}

/**
 * 执行查询（预编译语句，返回结果行）
 * @param {string} sql SQL 语句
 * @param {Array|Object} params 参数
 * @returns {Promise<Array>} 查询结果行
 */
export async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

/**
 * 执行写操作，返回插入的 id 和受影响行数
 * @param {string} sql SQL 语句
 * @param {Array|Object} params 参数
 * @returns {Promise<{insertId: number, affectedRows: number}>}
 */
export async function execute(sql, params = []) {
  const [result] = await pool.execute(sql, params);
  return result;
}

export { pool };
export default pool;
