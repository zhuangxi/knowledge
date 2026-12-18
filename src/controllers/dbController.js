import { testConnection } from '../db/index.js';

export async function status(ctx) {
  const ok = await testConnection();
  ctx.status = ok ? 200 : 503;
  ctx.body = {
    success: ok,
    message: ok ? '数据库连接正常' : '数据库连接失败',
  };
}
