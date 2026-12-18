import 'dotenv/config';

// 跨域来源白名单，逗号分隔；'*' 表示允许所有来源（此时无法携带凭证）
const rawOrigins = (process.env.CORS_ORIGIN || '*').split(',').map((s) => s.trim());

export const config = {
  port: Number(process.env.PORT) || 3000,
  env: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'knowledge1',
  },
  cors: {
    // 允许的来源列表；'*' 为全放行
    origins: rawOrigins,
    // 是否允许携带 Cookie / Authorization 等凭证
    credentials: process.env.CORS_CREDENTIALS === 'true',
    // 允许的请求方法
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    // 允许的请求头
    allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    // 预检请求（OPTIONS）的缓存时间，单位秒
    maxAge: 86400,
  },
};
