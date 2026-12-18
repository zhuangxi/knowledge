import app from './app.js';
import { config } from './config/index.js';
import { ensureDatabase, testConnection, pool } from './db/index.js';
import { ensureTables } from './db/migrate.js';

// 启动时：确保数据库存在 -> 确保表存在（缺失则按 SQL 文件建表）-> 测试连通性
try {
  await ensureDatabase();
  await ensureTables();
} catch (err) {
  console.error(`❌ 数据库初始化失败：${err.message}`);
  process.exit(1);
}

// 测试连通性（失败不阻塞服务启动，仅告警）
await testConnection();

const server = app.listen(config.port, () => {
  console.log(`🚀 Server running at http://localhost:${config.port}`);
});

// 优雅关闭：先断开数据库连接池，再关闭 HTTP 服务
async function shutdown(signal) {
  console.log(`\n收到 ${signal}，正在关闭服务...`);
  server.close(async () => {
    await pool.end();
    console.log('服务已关闭');
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
