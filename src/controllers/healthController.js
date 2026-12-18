export async function ping(ctx) {
  ctx.body = {
    success: true,
    message: 'pong',
  };
}

export async function info(ctx) {
  ctx.body = {
    success: true,
    data: {
      service: 'knowledge-map-server',
      version: '1.0.0',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  };
}
