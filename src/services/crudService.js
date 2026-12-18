import { query, execute } from '../db/index.js';

/**
 * 构造一个带 HTTP 状态的错误（由 errorHandler 统一返回给客户端）
 */
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  err.expose = true;
  return err;
}

/**
 * 根据资源元数据生成对应的 CRUD 服务。
 * @param {{table: string, fields: string[], filterable?: string[], sortable?: string[], defaultOrder?: string}} resource
 */
export function createCrudService(resource) {
  const { table, fields, filterable = [], sortable = [], defaultOrder = '`id` DESC' } = resource;

  async function list(params = {}) {
    const { page = 1, pageSize = 20, sort, order = 'asc', ...rest } = params;
    const pageNum = Math.max(1, Number(page) || 1);
    const size = Math.min(100, Math.max(1, Number(pageSize) || 20));
    const offset = (pageNum - 1) * size;

    // 仅允许白名单字段参与等值过滤
    const where = [];
    const values = [];
    for (const key of filterable) {
      if (rest[key] !== undefined && rest[key] !== '') {
        where.push(`\`${key}\` = ?`);
        values.push(rest[key]);
      }
    }
    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    // 排序字段白名单校验；未传 sort 时用资源默认排序
    let orderClause;
    if (sort && sortable.includes(sort)) {
      const dir = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
      orderClause = `ORDER BY \`${sort}\` ${dir}`;
    } else {
      orderClause = `ORDER BY ${defaultOrder}`;
    }

    const countRows = await query(
      `SELECT COUNT(*) AS total FROM \`${table}\` ${whereClause}`,
      values,
    );
    const total = countRows[0].total;

    const rows = await query(
      `SELECT * FROM \`${table}\` ${whereClause} ${orderClause} LIMIT ${size} OFFSET ${offset}`,
      values,
    );

    return { list: rows, total, page: pageNum, pageSize: size };
  }

  async function getById(id) {
    const rows = await query(`SELECT * FROM \`${table}\` WHERE \`id\` = ?`, [id]);
    return rows[0] || null;
  }

  async function create(data = {}) {
    const keys = fields.filter((f) => data[f] !== undefined);
    if (keys.length === 0) {
      throw httpError(400, '没有可写入的字段');
    }
    const columns = keys.map((f) => `\`${f}\``).join(', ');
    const placeholders = keys.map(() => '?').join(', ');
    const values = keys.map((f) => data[f]);

    const result = await execute(
      `INSERT INTO \`${table}\` (${columns}) VALUES (${placeholders})`,
      values,
    );
    return getById(result.insertId);
  }

  async function update(id, data = {}) {
    const keys = fields.filter((f) => data[f] !== undefined);
    if (keys.length === 0) {
      throw httpError(400, '没有可更新的字段');
    }
    const sets = keys.map((f) => `\`${f}\` = ?`).join(', ');
    const values = keys.map((f) => data[f]);

    await execute(`UPDATE \`${table}\` SET ${sets} WHERE \`id\` = ?`, [...values, id]);
    return getById(id);
  }

  async function remove(id) {
    const result = await execute(`DELETE FROM \`${table}\` WHERE \`id\` = ?`, [id]);
    return result.affectedRows;
  }

  return { list, getById, create, update, remove };
}
