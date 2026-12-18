import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { config } from '../config/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SQL_DIR = path.resolve(__dirname, '../../sqls');

/**
 * 去掉 SQL 注释（块注释 + 行首 `--` 注释），避免把注释里的建表语句误判为真实表名。
 * 只移除「行首为 --」的行，不会误伤字符串内容中的 `--`。
 */
function stripComments(sql) {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !/^\s*--/.test(line))
    .join('\n');
}

/**
 * 从 SQL 内容中解析出 CREATE TABLE 的表名。
 */
function parseTableNames(sql) {
  const cleaned = stripComments(sql);
  const names = [];
  const re = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?([a-zA-Z0-9_]+)`?/gi;
  let m;
  while ((m = re.exec(cleaned)) !== null) {
    names.push(m[1]);
  }
  return names;
}

async function readSqlFiles() {
  const entries = await fs.readdir(SQL_DIR);
  return entries.filter((f) => f.endsWith('.sql')).sort();
}

/**
 * 检查 sqls/ 目录下各 SQL 文件定义的表是否存在，
 * 若某文件存在缺失的表，则执行该文件自动建表（含初始化数据）。
 */
export async function ensureTables() {
  const files = await readSqlFiles();
  if (files.length === 0) {
    console.log('📦 sqls 目录下无 SQL 文件，跳过建表');
    return;
  }

  // 迁移用独立连接，开启 multipleStatements 以执行整份 SQL 文件
  const conn = await mysql.createConnection({ ...config.db, multipleStatements: true });
  try {
    for (const file of files) {
      const sqlPath = path.join(SQL_DIR, file);
      const sql = await fs.readFile(sqlPath, 'utf8');
      const tableNames = parseTableNames(sql);

      if (tableNames.length === 0) {
        console.log(`📦 ${file} 未包含建表语句，跳过`);
        continue;
      }

      const placeholders = tableNames.map(() => '?').join(',');
      const [rows] = await conn.query(
        `SELECT TABLE_NAME FROM information_schema.TABLES
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME IN (${placeholders})`,
        [config.db.database, ...tableNames],
      );
      const existing = new Set(rows.map((r) => r.TABLE_NAME));
      const missing = tableNames.filter((t) => !existing.has(t));

      if (missing.length === 0) {
        console.log(`📦 ${file} 相关表已存在，跳过`);
        continue;
      }

      console.log(`📦 ${file} 缺失表 [${missing.join(', ')}]，执行建表...`);
      await conn.query(sql);
      console.log(`✅ ${file} 建表完成`);
    }
  } finally {
    await conn.end();
  }
}
