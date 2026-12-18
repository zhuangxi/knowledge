import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { config } from '../src/config/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const htmlPath = path.join(ROOT, '..', 'h.html');

// section id -> 大类 code
const CAT_CODE = {
  's-html': 'html',
  's-css': 'css',
  's-js': 'javascript',
  's-ts': 'typescript',
  's-framework': 'framework',
  's-state': 'state',
  's-build': 'build',
  's-package': 'package',
  's-fullstack': 'fullstack',
  's-network': 'network',
  's-browser': 'browser',
  's-perf': 'performance',
  's-test': 'testing',
  's-security': 'security',
  's-engineering': 'engineering',
  's-crossplatform': 'crossplatform',
};

// 旧面试题 id -> 新的小类 code（h.html 卡片）
const QUESTION_MAP = {
  1: 'javascript-1', 2: 'javascript-1',
  3: 'javascript-3', 4: 'javascript-3',
  5: 'javascript-2', 6: 'javascript-2',
  7: 'javascript-4', 8: 'javascript-4',
  9: 'javascript-5', 10: 'javascript-6',
  11: 'javascript-8', 12: 'javascript-7',
  13: 'css-2', 14: 'css-2',
  15: 'css-3', 16: 'css-4',
  17: 'css-1', 18: 'css-1',
  19: 'css-2', 20: 'css-2',
  21: 'css-6', 22: 'css-6',
  23: 'html-1', 24: 'html-1',
  25: 'html-2', 26: 'html-2',
  27: 'browser-4', 28: 'browser-4',
  29: 'html-3', 30: 'html-3',
  31: 'framework-1', 32: 'framework-1',
  33: 'framework-1', 34: 'framework-1',
  35: 'framework-1', 36: 'state-1',
  37: 'framework-1', 38: 'framework-1',
  39: 'framework-2', 40: 'framework-2',
  41: 'framework-2', 42: 'framework-2',
  43: 'framework-2', 44: 'framework-2',
  45: 'state-5', 46: 'state-4',
  47: 'browser-1', 48: 'browser-2',
  49: 'javascript-5', 50: 'javascript-5',
  51: 'network-5', 52: 'network-5',
  53: 'security-1', 54: 'security-2',
  55: 'network-1', 56: 'network-1',
  57: 'network-1', 58: 'network-1',
  59: 'network-6', 60: 'network-6',
  61: 'network-2', 62: 'network-4',
};

function stripTags(s) {
  return s.replace(/<[^>]+>/g, '').trim();
}

// 解析 h.html：返回 [{ code, title, desc, cards: [{title, desc, bullets[]}] }]
function parseHtml(html) {
  const sections = [];
  const sectionRe = /<section class="cat" id="([^"]+)"[^>]*>([\s\S]*?)<\/section>/g;
  let sm;
  while ((sm = sectionRe.exec(html))) {
    const id = sm[1];
    const body = sm[2];
    const title = (body.match(/<h2>([^<]+)<\/h2>/) || [])[1]?.trim() || '';
    const desc = (body.match(/<div class="cat-desc">([^<]*)<\/div>/) || [])[1]?.trim() || '';
    const cards = [];
    const cardRe = /<article class="card">([\s\S]*?)<\/article>/g;
    let cm;
    while ((cm = cardRe.exec(body))) {
      const c = cm[1];
      const ctitle = (c.match(/<h3>([^<]+)<\/h3>/) || [])[1]?.trim() || '';
      const cdesc = (c.match(/<p class="desc">([^<]*)<\/p>/) || [])[1]?.trim() || '';
      const bullets = [...c.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => stripTags(m[1]));
      cards.push({ title: ctitle, desc: cdesc, bullets });
    }
    sections.push({ id, title, desc, cards });
  }
  return sections;
}

async function main() {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const sections = parseHtml(html);

  // 汇总分类 / 小类 / 知识点
  const categories = [];
  const subcategories = [];
  const points = [];
  let subId = 0;

  for (const sec of sections) {
    const catCode = CAT_CODE[sec.id] || sec.id.replace('s-', '');
    const catId = categories.length + 1;
    categories.push({ id: catId, name: sec.title, code: catCode, description: sec.desc, sort_order: catId });

    sec.cards.forEach((card, idx) => {
      subId += 1;
      const code = `${catCode}-${idx + 1}`;
      subcategories.push({
        id: subId, category_id: catId, name: card.title, code,
        description: card.desc, sort_order: idx + 1,
      });
      points.push({
        id: subId, subcategory_id: subId, title: card.title,
        summary: card.desc,
        content: card.bullets.map((b) => `- ${b}`).join('\n'),
        difficulty: 2, importance: 2,
        tags: catCode, sort_order: idx + 1,
      });
    });
  }

  const conn = await mysql.createConnection({ ...config.db, multipleStatements: true });
  try {
    // 1. 保存旧面试题
    const [oldQuestions] = await conn.query('SELECT * FROM interview_question ORDER BY id');
    console.log(`读取旧面试题 ${oldQuestions.length} 条`);

    // 2. 清空（外键依赖反向）
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    await conn.query('TRUNCATE TABLE interview_question');
    await conn.query('TRUNCATE TABLE knowledge_point');
    await conn.query('TRUNCATE TABLE tech_subcategory');
    await conn.query('TRUNCATE TABLE tech_category');
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');

    // 3. 写入分类 / 小类 / 知识点
    await conn.query(
      'INSERT INTO tech_category (id, name, code, description, sort_order) VALUES ?',
      [categories.map((c) => [c.id, c.name, c.code, c.description, c.sort_order])],
    );
    await conn.query(
      'INSERT INTO tech_subcategory (id, category_id, name, code, description, sort_order) VALUES ?',
      [subcategories.map((s) => [s.id, s.category_id, s.name, s.code, s.description, s.sort_order])],
    );
    await conn.query(
      'INSERT INTO knowledge_point (id, subcategory_id, title, summary, content, difficulty, importance, tags, sort_order) VALUES ?',
      [points.map((p) => [p.id, p.subcategory_id, p.title, p.summary, p.content, p.difficulty, p.importance, p.tags, p.sort_order])],
    );

    // 4. 重挂面试题
    for (const q of oldQuestions) {
      const code = QUESTION_MAP[q.id];
      const sub = subcategories.find((s) => s.code === code);
      if (!sub) {
        console.warn(`面试题 #${q.id} 未找到映射 ${code}，跳过`);
        continue;
      }
      await conn.query(
        'INSERT INTO interview_question (id, knowledge_point_id, title, question, answer, difficulty, frequency, company, tags, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [q.id, sub.id, q.title, q.question, q.answer, q.difficulty, q.frequency, q.company, q.tags, q.sort_order],
      );
    }

    // 5. 统计
    const [[{ n: catN }]] = await conn.query('SELECT COUNT(*) AS n FROM tech_category');
    const [[{ n: subN }]] = await conn.query('SELECT COUNT(*) AS n FROM tech_subcategory');
    const [[{ n: ptN }]] = await conn.query('SELECT COUNT(*) AS n FROM knowledge_point');
    const [[{ n: qN }]] = await conn.query('SELECT COUNT(*) AS n FROM interview_question');
    console.log(`✅ 完成：${catN} 大类 / ${subN} 小类 / ${ptN} 知识点 / ${qN} 面试题`);
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
