# Knowledge-map Server

基于 Koa 的 Node.js 后端项目。

## 技术栈

- [Koa](https://koajs.com/) — Web 框架
- [@koa/router](https://github.com/koajs/router) — 路由
- [@koa/cors](https://github.com/koajs/cors) — 跨域
- [koa-bodyparser](https://github.com/koajs/bodyparser) — 请求体解析
- [mysql2](https://github.com/sidorares/node-mysql2) — MySQL 驱动
- ESM (`"type": "module"`)

## 目录结构

```
src/
├── index.js          # 入口，启动服务、连接数据库
├── app.js            # Koa 应用组装（中间件、路由）
├── config/           # 配置（端口、数据库、跨域）
├── db/               # 数据库连接池与查询封装
├── middleware/       # 中间件（日志、错误处理、跨域）
├── controllers/      # 控制器
└── routes/           # 路由
```

## 快速开始

```bash
npm install

# 开发模式（热重载）
npm run dev

# 生产模式
npm start
```

默认端口为 `3000`，可通过环境变量 `PORT` 覆盖。

## 数据库

使用 MySQL，连接信息通过环境变量配置（见 `.env`）：

| 变量          | 默认值       | 说明       |
| ------------- | ------------ | ---------- |
| `DB_HOST`     | `127.0.0.1`  | 主机       |
| `DB_PORT`     | `3306`       | 端口       |
| `DB_USER`     | `root`       | 用户名     |
| `DB_PASSWORD` | 空           | 密码       |
| `DB_NAME`     | `knowledge1`  | 数据库名   |

首次使用请先复制 `.env.example` 为 `.env` 并按需修改。

服务启动时会自动检查 `DB_NAME` 指定的数据库是否存在，不存在则自动创建（utf8mb4），无需手动建库。

同时会扫描 `sqls/` 目录下的 `.sql` 文件，解析其中的 `CREATE TABLE` 表名，若对应表缺失则自动执行该文件建表并初始化数据；表已存在则跳过（不会重复执行，避免覆盖数据）。

`sqls/` 目录两个文件分工：

- `frontend_knowledge_base.sql` — 表结构（建库时自动执行）
- `frontend_knowledge_seed.sql` — 种子数据（16 大类 / 101 小类 / 101 知识点 / 154 面试题），仅含数据、可重复执行重置
- `frontend_knowledge_questions.sql` — 补充的 92 道面试题（可单独追加到已有库）

种子数据来自项目根目录的 `h.html`（前端知识图谱）。如需从 `h.html` 重新解析并导入，执行：

```bash
node scripts/import-html.mjs
```

或直接导入已有的种子文件：

```bash
mysql -u root --socket=/tmp/mysql.sock knowledge < sqls/frontend_knowledge_seed.sql
```

> 本机 MySQL 通过 Anaconda 安装，若服务未启动，可手动启动：
>
> ```bash
> /opt/anaconda3/bin/mysqld --datadir=/opt/anaconda3/data --socket=/tmp/mysql.sock --port=3306 --bind-address=127.0.0.1 &
> ```

## 接口

### 基础

| 方法 | 路径            | 说明           |
| ---- | --------------- | -------------- |
| GET  | `/api/ping`     | 连通性测试     |
| GET  | `/api/health`   | 服务状态信息   |
| GET  | `/api/db/status`| 数据库连接状态 |

### 增删改查（RESTful）

四类资源共用同一套 CRUD 路由：

| 资源 | 路径              | 对应表                |
| ---- | ----------------- | --------------------- |
| 大类 | `/api/categories` | `tech_category`       |
| 小类 | `/api/subcategories` | `tech_subcategory` |
| 知识点 | `/api/points`   | `knowledge_point`     |
| 面试题 | `/api/questions` | `interview_question`  |

> 小类表已扩展 `document_section_id`、`chapter_index`、`source_format`、`content_hash` 字段；知识点表已扩展 `document_id`、`document_section_id`、`heading_level`、`heading_path`、`source_format`、`content_hash` 字段。JavaScript 大类下的小类按《ECMAScript 6 入门》33 章组织，每个小类可包含多个知识点（小节）。

| 方法   | 路径                     | 说明         |
| ------ | ------------------------ | ------------ |
| GET    | `/api/:resource`         | 列表（分页） |
| GET    | `/api/:resource/:id`     | 查询单个     |
| POST   | `/api/:resource`         | 新增         |
| PUT    | `/api/:resource/:id`     | 更新         |
| DELETE | `/api/:resource/:id`     | 删除         |

列表接口通用查询参数：

- `page` / `pageSize` — 分页（`pageSize` 上限 100）
- `sort` / `order` — 排序字段与方向（`asc`/`desc`），字段受白名单约束
- 等值过滤 — 例如 `category_id`、`status`、`difficulty` 等（各资源支持的白名单字段不同）

示例：

```bash
# 列表 + 过滤 + 分页
curl "http://localhost:3000/api/subcategories?category_id=1&page=1&pageSize=10"

# 新增
curl -X POST http://localhost:3000/api/categories \
  -H 'Content-Type: application/json' \
  -d '{"name":"TypeScript","code":"typescript","sort_order":8}'

# 更新
curl -X PUT http://localhost:3000/api/categories/8 \
  -H 'Content-Type: application/json' \
  -d '{"status":0}'

# 删除
curl -X DELETE http://localhost:3000/api/categories/8
```

统一响应格式：`{ "success": true, "data": ... }`，错误时为 `{ "success": false, "message": "..." }`。可写字段受白名单约束（`id`、`created_at`、`updated_at` 等由系统管理，无法通过接口篡改）。
