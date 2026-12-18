// MySQL 常见错误码映射为友好的 HTTP 状态与提示
const MYSQL_ERROR_MAP = {
  ER_DUP_ENTRY: { status: 409, message: '数据已存在（唯一约束冲突）' },
  ER_NO_REFERENCED_ROW_2: { status: 400, message: '关联的记录不存在（外键约束）' },
  ER_ROW_IS_REFERENCED_2: { status: 409, message: '该记录被其他数据引用，无法删除' },
};

export default async function errorHandler(ctx, next) {
  try {
    await next();
  } catch (err) {
    // 优先用业务层显式设置的 status/expose
    let status = err.status || 500;
    let message = err.expose ? err.message : 'Internal Server Error';

    // MySQL 约束类错误统一转为友好的 4xx
    const mapped = MYSQL_ERROR_MAP[err.code];
    if (mapped) {
      status = mapped.status;
      message = mapped.message;
    }

    ctx.status = status;
    ctx.body = { success: false, message };
    // 非 4xx 错误打印堆栈，便于排查
    if (status >= 500) {
      console.error(err);
    }
    ctx.app.emit('error', err, ctx);
  }
}
