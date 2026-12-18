-- =============================================================
-- 前端技术知识库 · 数据库表结构
-- 层级：技术大类 -> 技术小类 -> 详细知识点 -> 对应面试题
-- 数据库：MySQL 8.0+ / 字符集 utf8mb4
-- =============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 按外键依赖的反向顺序删除，避免约束冲突
DROP TABLE IF EXISTS interview_question;
DROP TABLE IF EXISTS knowledge_point;
DROP TABLE IF EXISTS tech_subcategory;
DROP TABLE IF EXISTS tech_category;

SET FOREIGN_KEY_CHECKS = 1;

-- -------------------------------------------------------------
-- 1. 技术大类表：如 JavaScript、CSS、React、浏览器、网络
-- -------------------------------------------------------------
CREATE TABLE tech_category (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  name        VARCHAR(64)     NOT NULL                COMMENT '大类名称，如 JavaScript',
  code        VARCHAR(64)     NOT NULL                COMMENT '大类编码（英文标识），如 javascript',
  description VARCHAR(500)    NOT NULL DEFAULT ''     COMMENT '大类描述',
  icon        VARCHAR(128)    NOT NULL DEFAULT ''     COMMENT '图标地址或图标名',
  sort_order  INT UNSIGNED    NOT NULL DEFAULT 0      COMMENT '排序值，越小越靠前',
  status      TINYINT UNSIGNED NOT NULL DEFAULT 1     COMMENT '状态：1-启用，0-停用',
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_code (code),
  KEY idx_sort_status (sort_order, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='技术大类表';

-- -------------------------------------------------------------
-- 2. 技术小类表：隶属于某个大类，如 JavaScript 下的「原型与原型链」
-- -------------------------------------------------------------
CREATE TABLE tech_subcategory (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  category_id BIGINT UNSIGNED NOT NULL                COMMENT '所属大类ID',
  name        VARCHAR(64)     NOT NULL                COMMENT '小类名称，如 原型与原型链',
  code        VARCHAR(64)     NOT NULL                COMMENT '小类编码，同一大类内唯一',
  description VARCHAR(500)    NOT NULL DEFAULT ''     COMMENT '小类描述',
  sort_order  INT UNSIGNED    NOT NULL DEFAULT 0      COMMENT '排序值，越小越靠前',
  status      TINYINT UNSIGNED NOT NULL DEFAULT 1     COMMENT '状态：1-启用，0-停用',
  document_section_id BIGINT UNSIGNED NULL           COMMENT '对应教程章节记录ID（document_sections.id）',
  chapter_index      SMALLINT UNSIGNED NULL          COMMENT '教程章序号，从1开始',
  source_format      VARCHAR(20)    NOT NULL DEFAULT 'markdown' COMMENT '来源内容格式，统一为 markdown',
  content_hash       CHAR(64)       NULL             COMMENT '章节内容 SHA-256',
  created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  UNIQUE KEY uk_cat_code (category_id, code),
  KEY idx_category_sort (category_id, sort_order),
  KEY idx_sub_doc_section (document_section_id),
  CONSTRAINT fk_sub_category
    FOREIGN KEY (category_id) REFERENCES tech_category (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='技术小类表';

-- -------------------------------------------------------------
-- 3. 详细知识点表：隶属于某个小类，如「原型与原型链是什么」
-- -------------------------------------------------------------
CREATE TABLE knowledge_point (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  subcategory_id BIGINT UNSIGNED NOT NULL                COMMENT '所属小类ID',
  title          VARCHAR(200)    NOT NULL                COMMENT '知识点标题',
  summary        VARCHAR(500)    NOT NULL DEFAULT ''     COMMENT '一句话摘要',
  content        TEXT                                    COMMENT '详细内容（Markdown 格式）',
  difficulty     TINYINT UNSIGNED NOT NULL DEFAULT 1     COMMENT '难度：1-初级，2-中级，3-高级',
  importance     TINYINT UNSIGNED NOT NULL DEFAULT 1     COMMENT '重要程度：1-一般，2-重要，3-核心',
  tags           VARCHAR(255)    NOT NULL DEFAULT ''     COMMENT '标签，多个用英文逗号分隔',
  sort_order     INT UNSIGNED    NOT NULL DEFAULT 0      COMMENT '排序值，越小越靠前',
  status         TINYINT UNSIGNED NOT NULL DEFAULT 1     COMMENT '状态：1-启用，0-停用',
  document_id         BIGINT UNSIGNED NULL           COMMENT '所属文档ID（documents.id）',
  document_section_id BIGINT UNSIGNED NULL           COMMENT '对应教程小节记录ID（document_sections.id）',
  heading_level       TINYINT UNSIGNED NULL          COMMENT 'Markdown 标题级别 1-6',
  heading_path        VARCHAR(2000)  NULL            COMMENT '完整标题层级路径',
  source_format       VARCHAR(20)    NOT NULL DEFAULT 'markdown' COMMENT '来源内容格式，统一为 markdown',
  content_hash        CHAR(64)       NULL            COMMENT '小节内容 SHA-256',
  created_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_sub_sort (subcategory_id, sort_order),
  KEY idx_difficulty (difficulty),
  KEY idx_kp_doc_section (document_section_id),
  CONSTRAINT fk_kp_subcategory
    FOREIGN KEY (subcategory_id) REFERENCES tech_subcategory (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='详细知识点表';

-- -------------------------------------------------------------
-- 4. 面试题表：隶属于某个知识点，如「谈谈你对原型链的理解」
-- -------------------------------------------------------------
CREATE TABLE interview_question (
  id                 BIGINT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID',
  knowledge_point_id BIGINT UNSIGNED NOT NULL                COMMENT '对应知识点ID',
  title              VARCHAR(300)    NOT NULL                COMMENT '题目标题',
  question           TEXT            NOT NULL                COMMENT '题目内容（Markdown 格式）',
  answer             LONGTEXT                                COMMENT '参考答案（Markdown 格式）',
  difficulty         TINYINT UNSIGNED NOT NULL DEFAULT 1     COMMENT '难度：1-初级，2-中级，3-高级',
  frequency          TINYINT UNSIGNED NOT NULL DEFAULT 1     COMMENT '出现频率：1-低，2-中，3-高',
  company            VARCHAR(255)    NOT NULL DEFAULT ''     COMMENT '考察公司，多个用英文逗号分隔',
  tags               VARCHAR(255)    NOT NULL DEFAULT ''     COMMENT '标签，多个用英文逗号分隔',
  sort_order         INT UNSIGNED    NOT NULL DEFAULT 0      COMMENT '排序值，越小越靠前',
  status             TINYINT UNSIGNED NOT NULL DEFAULT 1     COMMENT '状态：1-启用，0-停用',
  created_at         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  updated_at         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (id),
  KEY idx_kp_sort (knowledge_point_id, sort_order),
  KEY idx_difficulty (difficulty),
  KEY idx_frequency (frequency),
  CONSTRAINT fk_iq_knowledge_point
    FOREIGN KEY (knowledge_point_id) REFERENCES knowledge_point (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='面试题表';

-- =============================================================
-- 示例数据：以 JavaScript「原型与原型链」为主线
-- =============================================================

INSERT INTO tech_category (id, name, code, description, sort_order) VALUES
  (1, 'JavaScript', 'javascript', 'JS 语言核心与进阶', 1),
  (2, 'CSS',        'css',        '样式与布局', 2),
  (3, 'HTML',       'html',       '语义化与结构', 3),
  (4, 'React',      'react',      'React 框架生态', 4),
  (5, 'Vue',        'vue',        'Vue 框架生态', 5),
  (6, '浏览器',     'browser',    '渲染机制与性能优化', 6),
  (7, '计算机网络', 'network',    'HTTP 与网络基础', 7);

INSERT INTO tech_subcategory (id, category_id, name, code, description, sort_order) VALUES
  (1, 1, '数据类型',        'data-type',      '基本类型与引用类型', 1),
  (2, 1, '原型与原型链',    'prototype',      '原型、原型链、构造函数', 2),
  (3, 1, '作用域与闭包',    'scope-closure',  '执行上下文、作用域链、闭包', 3),
  (4, 1, '异步编程',        'async',          '事件循环、Promise、async/await', 4),
  (5, 1, 'ES6+',            'es6-plus',       '新语法与新特性', 5),
  (6, 2, '布局',            'layout',         'Flex、Grid、定位', 1),
  (7, 6, '渲染机制',        'rendering',      '重排、重绘、合成', 1);

INSERT INTO knowledge_point (id, subcategory_id, title, summary, content, difficulty, importance, tags, sort_order) VALUES
  (1, 2, '原型与原型链是什么',
   '每个对象都有原型，原型上的属性通过原型链被实例共享。',
   '## 原型\n每个函数都有一个 `prototype` 属性，它指向一个对象；通过 `new` 创建的实例会有一个内部指针 `__proto__` 指向构造函数的 `prototype`。\n\n## 原型链\n访问对象属性时，先找自身，找不到则沿 `__proto__` 逐级向上，直到 `Object.prototype`，再往上为 `null`。这条链就是原型链。',
   2, 3, '原型,原型链,继承', 1),
  (2, 2, 'constructor 与 instanceof',
   'constructor 指回构造函数，instanceof 沿原型链判断实例归属。',
   '`constructor` 是原型对象上指向构造函数的属性；`instanceof` 运算符通过检查右边函数的 `prototype` 是否出现在左边对象的原型链上来判断。',
   2, 2, 'constructor,instanceof', 2),
  (3, 3, '闭包的形成与用途',
   '函数与其词法环境的组合，可访问外部作用域变量。',
   '闭包 = 函数 + 定义时的词法环境。常见用途：数据私有化、柯里化、防抖节流。注意不合理使用会导致内存无法释放。',
   2, 3, '闭包,作用域,内存', 1),
  (4, 4, '事件循环 Event Loop',
   '宏任务与微任务的执行顺序决定了异步回调的时机。',
   '同步代码先执行，微任务（Promise 回调）在当前宏任务结束后清空，再进行下一个宏任务（setTimeout 等）。',
   3, 3, '事件循环,宏任务,微任务', 1),
  (5, 6, 'Flexbox 弹性布局',
   '一维布局模型，通过容器与项目属性分配空间。',
   '容器设置 `display:flex` 后，通过 `justify-content`、`align-items`、`flex` 等属性控制主轴与交叉轴上的对齐与分配。',
   1, 2, 'Flex,布局', 1);

INSERT INTO interview_question (id, knowledge_point_id, title, question, answer, difficulty, frequency, company, tags, sort_order) VALUES
  (1, 1, '谈谈你对 JavaScript 原型链的理解',
   '请描述什么是原型、原型链，以及属性查找的过程。',
   '1. 每个函数都有 prototype 属性，指向原型对象；\n2. 实例通过 __proto__ 指向构造函数的 prototype；\n3. 属性查找先找自身，再沿原型链向上，直到 Object.prototype（其原型为 null）；\n4. 原型链实现了继承与属性共享。',
   2, 3, '字节,阿里,腾讯', '原型,原型链', 1),
  (2, 1, 'new 操作符执行时发生了什么？',
   '使用 new 调用构造函数时，内部具体做了哪些事？',
   '1. 创建一个新对象；\n2. 将新对象的 __proto__ 指向构造函数的 prototype；\n3. 以新对象为 this 执行构造函数；\n4. 若构造函数返回对象类型则返回该对象，否则返回新创建的对象。',
   2, 3, '字节,美团', 'new,原型', 2),
  (3, 3, '什么是闭包？有哪些应用场景？',
   '请解释闭包的概念，并举例说明它的使用场景。',
   '闭包是函数与其词法环境的组合，能访问外部函数作用域的变量。场景：数据私有化、函数柯里化、防抖节流、模块模式。注意避免循环引用造成的内存泄漏。',
   2, 3, '阿里,腾讯,字节', '闭包,内存', 1),
  (4, 4, '请描述浏览器的事件循环机制',
   '宏任务和微任务的执行顺序是怎样的？',
   '1. 执行同步代码（属于宏任务）；\n2. 同步代码执行完后，清空所有微任务队列；\n3. 渲染页面；\n4. 取下一个宏任务执行，如此循环。常见微任务：Promise.then、MutationObserver；宏任务：setTimeout、script、I/O。',
   3, 3, '字节,阿里,百度', '事件循环,异步', 1);

-- =============================================================
-- 常用查询示例
-- =============================================================
-- 查询某个大类下的完整知识树（大类 -> 小类 -> 知识点 -> 面试题）
-- SELECT c.name AS category, s.name AS subcategory, k.title AS point, q.title AS question
-- FROM tech_category c
-- JOIN tech_subcategory s ON s.category_id = c.id
-- JOIN knowledge_point k ON k.subcategory_id = s.id
-- LEFT JOIN interview_question q ON q.knowledge_point_id = k.id
-- WHERE c.code = 'javascript'
-- ORDER BY s.sort_order, k.sort_order, q.sort_order;

-- =============================================================
-- 可选扩展：多对多关系
-- 若一道面试题可能关联多个知识点、一个知识点对应多道题，
-- 可去掉 interview_question.knowledge_point_id，改用中间表：
--
-- CREATE TABLE question_point_rel (
--   question_id BIGINT UNSIGNED NOT NULL,
--   point_id    BIGINT UNSIGNED NOT NULL,
--   PRIMARY KEY (question_id, point_id),
--   KEY idx_point (point_id),
--   CONSTRAINT fk_rel_q FOREIGN KEY (question_id) REFERENCES interview_question (id) ON DELETE CASCADE,
--   CONSTRAINT fk_rel_p FOREIGN KEY (point_id)    REFERENCES knowledge_point (id)   ON DELETE CASCADE
-- ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='面试题-知识点关联表';
--
-- 同理，标签若需规范化管理，可拆出 tag 表 + 关联表。
-- =============================================================
