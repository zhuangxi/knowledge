import cors from '@koa/cors';
import { config } from '../config/index.js';

const { origins, credentials, allowMethods, allowHeaders, maxAge } = config.cors;

// 判断是否全放行
const allowAll = origins.includes('*');

export default cors({
  // 动态校验来源：白名单命中则回显该来源，未命中则不设置 CORS 头
  origin: (ctx) => {
    const origin = ctx.get('Origin');
    if (!origin) return ''; // 同源请求或非浏览器请求，无需 CORS 头
    if (allowAll || origins.includes(origin)) return origin;
    return '';
  },
  credentials,
  allowMethods,
  allowHeaders,
  maxAge,
});
