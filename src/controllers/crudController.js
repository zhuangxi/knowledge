/**
 * 根据 CRUD 服务生成一组 RESTful 控制器。
 */
export function createCrudController(service) {
  function parseId(raw) {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
      const err = new Error('无效的 ID');
      err.status = 400;
      err.expose = true;
      throw err;
    }
    return id;
  }

  return {
    async list(ctx) {
      const data = await service.list(ctx.query);
      ctx.body = { success: true, data };
    },

    async get(ctx) {
      const row = await service.getById(parseId(ctx.params.id));
      if (!row) {
        ctx.throw(404, '记录不存在');
      }
      ctx.body = { success: true, data: row };
    },

    async create(ctx) {
      const row = await service.create(ctx.request.body || {});
      ctx.status = 201;
      ctx.body = { success: true, data: row };
    },

    async update(ctx) {
      const row = await service.update(parseId(ctx.params.id), ctx.request.body || {});
      if (!row) {
        ctx.throw(404, '记录不存在');
      }
      ctx.body = { success: true, data: row };
    },

    async remove(ctx) {
      const affected = await service.remove(parseId(ctx.params.id));
      if (!affected) {
        ctx.throw(404, '记录不存在');
      }
      ctx.body = { success: true, message: '删除成功' };
    },
  };
}
