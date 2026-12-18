// 各资源的元数据：表名、可写字段、可过滤字段、可排序字段、默认排序
// 字段白名单既能防止越权写入（如篡改 id/created_at），也能杜绝 SQL 注入
export const resources = {
  categories: {
    table: 'tech_category',
    fields: ['name', 'code', 'description', 'icon', 'sort_order', 'status'],
    filterable: ['code', 'status'],
    sortable: ['id', 'name', 'code', 'sort_order', 'created_at'],
    defaultOrder: '`sort_order` ASC, `id` ASC',
  },
  subcategories: {
    table: 'tech_subcategory',
    fields: [
      'category_id', 'name', 'code', 'description', 'sort_order', 'status',
      'chapter_index', 'source_format',
    ],
    filterable: ['category_id', 'code', 'status', 'chapter_index'],
    sortable: ['id', 'name', 'category_id', 'sort_order', 'chapter_index', 'created_at'],
    defaultOrder: '`sort_order` ASC, `id` ASC',
  },
  points: {
    table: 'knowledge_point',
    fields: [
      'subcategory_id', 'title', 'summary', 'content',
      'difficulty', 'importance', 'tags', 'sort_order', 'status',
      'heading_level', 'heading_path', 'source_format',
    ],
    filterable: ['subcategory_id', 'difficulty', 'importance', 'status', 'heading_level'],
    sortable: [
      'id', 'title', 'subcategory_id', 'sort_order',
      'difficulty', 'importance', 'heading_level', 'created_at',
    ],
    defaultOrder: '`sort_order` ASC, `id` ASC',
  },
  questions: {
    table: 'interview_question',
    fields: [
      'knowledge_point_id', 'title', 'question', 'answer',
      'difficulty', 'frequency', 'company', 'tags', 'sort_order', 'status',
    ],
    filterable: ['knowledge_point_id', 'difficulty', 'frequency', 'status'],
    sortable: ['id', 'title', 'knowledge_point_id', 'sort_order', 'difficulty', 'frequency', 'created_at'],
    defaultOrder: '`sort_order` ASC, `id` ASC',
  },
};
