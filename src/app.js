import Koa from 'koa';
import bodyParser from 'koa-bodyparser';

import cors from './middleware/cors.js';
import logger from './middleware/logger.js';
import errorHandler from './middleware/errorHandler.js';
import router from './routes/index.js';

const app = new Koa();

app.use(errorHandler);
app.use(logger);
app.use(cors);
app.use(bodyParser());

app.use(router.routes());
app.use(router.allowedMethods());

// 兜底错误监听，避免未捕获错误导致进程崩溃
app.on('error', (err) => {
  console.error('app error:', err.message);
});

export default app;
