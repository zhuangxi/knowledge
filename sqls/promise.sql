-- =============================================================
-- JavaScript 大类 · Promise 对象（对照 es6.ruanyifeng.com 的 Promise 章节）
-- 新增 1 个小类 + 1 个知识点 + 4 道面试题
-- =============================================================

SET NAMES utf8mb4;

INSERT INTO tech_subcategory (id, category_id, name, code, description, sort_order) VALUES
  (120, 3, 'Promise 对象', 'javascript-promise', 'Promise 状态、实例方法与静态方法', 29);

INSERT INTO knowledge_point (id, subcategory_id, title, summary, content, difficulty, importance, tags, sort_order) VALUES
  (120, 120, 'Promise 对象',
   'Promise 是 ES6 引入的异步编程方案，掌握状态机制与实例/静态方法。',
   '## 含义
Promise 是异步编程的一种解决方案，比传统的回调函数更合理、更强大，ES6 将其写进了语言标准。

- 三种状态：`pending`（进行中）、`fulfilled`（已成功）、`rejected`（已失败）
- 状态不受外界影响，只能由异步操作的结果决定
- 状态一旦改变就不会再变（只能 `pending -> fulfilled` 或 `pending -> rejected`），任何时候都能得到这个结果
- 缺点：无法取消、错误若不设置回调会被「吃掉」、`pending` 阶段无法得知进行到哪一步

## 基本用法
用构造函数创建实例：

```
const promise = new Promise(function(resolve, reject) {
  // 异步操作
  if (成功) resolve(value);
  else reject(error);
});
```

- `resolve` / `reject` 由 JS 引擎提供，参数会传给后续回调
- Promise 新建后**立即执行**（构造器函数体同步执行）
- 调用 `resolve` 或 `reject` 不会终止函数后续执行，应在前面加 `return` 避免意外
- `resolve` 传入另一个 Promise 实例时，外层状态由内层 Promise 决定

## 实例方法
- **then(onFulfilled, onRejected)**：返回新的 Promise 实例，支持链式调用；前一个回调的返回值会作为参数传给下一个回调
- **catch(onRejected)**：`then(null, rejection)` 的别名；错误会沿链「冒泡」直到被最近的 `catch` 捕获
  - 建议总是用 `catch` 而不是 `then` 的第二个参数（能捕获前面 `then` 里抛出的错误）
  - `catch` 返回的仍是 Promise，后面还能继续 `then`
- **finally(callback)**：无论成功失败都会执行，回调不接受参数，返回原值（ES2018）

## 静态方法
- **Promise.all([...])**：全部 `fulfilled` 才 `fulfilled`，返回结果数组；只要一个 `rejected` 就整体 `rejected`
- **Promise.race([...])**：第一个改变状态的实例决定最终结果，常用于超时控制
- **Promise.allSettled([...])**：等所有实例都「结束」后改变状态，**总是 `fulfilled`**，返回 `[{status, value|reason}]`（ES2020）
- **Promise.any([...])**：一个 `fulfilled` 就 `fulfilled`；全部 `rejected` 才 `rejected`，抛 `AggregateError`（ES2021）

## resolve 与 reject
- **Promise.resolve(x)** 将值转为 Promise，分四种情况：
  1. 参数是 Promise 实例 → 原样返回
  2. 参数是 thenable 对象 → 转为 Promise 并立即执行其 `then`
  3. 参数是普通值/无 then 的对象 → 返回 `resolved` 状态的 Promise
  4. 不带参数 → 返回一个 `resolved` 状态的 Promise（方便启动链式调用）
- **Promise.reject(reason)**：返回 `rejected` 状态的 Promise，`reason` 原样作为后续 `catch` 的参数

## 应用
- 将加载图片、Ajax 请求等异步操作包装成 Promise
- 与 Generator 函数结合，实现异步流程控制（`async/await` 的前身）

## Promise.try()
- 统一「同步函数」和「异步函数」的处理（ES2025 提案）
- 让同步函数同步执行、异步函数异步执行，都用 `then/catch` 统一管理
- 能同时捕获同步错误和异步错误，避免手动写 `try...catch`',
   2, 3, 'Promise,异步,then,catch', 1);

INSERT INTO interview_question (id, knowledge_point_id, title, question, answer, difficulty, frequency, company, tags, sort_order) VALUES
  (169, 120, 'Promise 有哪三种状态？状态变化有什么特点？',
   '请说明 Promise 的状态机制。',
   '1. 三种状态：pending（进行中）、fulfilled（已成功）、rejected（已失败）；\n2. 状态只由异步操作结果决定，外界无法改变；\n3. 状态一旦改变就不会再变，只能 pending -> fulfilled 或 pending -> rejected；\n4. 状态改变后再添加回调，也能立即拿到结果（区别于事件）；\n5. resolved 一般指已定型（本章特指 fulfilled）。',
   2, 3, '字节,阿里', 'Promise,状态', 1),
  (170, 120, 'Promise.all、race、allSettled、any 有什么区别？',
   '请对比四个静态方法。',
   '1. all：全部成功才成功，返回结果数组，一个失败整体失败；\n2. race：第一个改变状态的实例决定结果，常用作超时；\n3. allSettled：等全部结束，总是成功，返回 [{status, value|reason}]（ES2020）；\n4. any：一个成功即成功，全部失败才失败，抛 AggregateError（ES2021）；\n5. 选型：都需成功用 all，竞速用 race，需知道全部结果用 allSettled，任一成功用 any。',
   2, 3, '字节,腾讯', 'Promise,all,race,allSettled,any', 2),
  (171, 120, '为什么推荐用 catch 而不是 then 的第二个参数处理错误？',
   '请说明错误处理的最佳实践。',
   '1. catch 是 then(null, rejection) 的别名；\n2. catch 能捕获前面 then 回调里抛出的错误，then 第二参数不能；\n3. catch 更接近同步 try/catch 的写法，语义清晰；\n4. Promise 错误会沿链冒泡，统一用 catch 便于集中处理；\n5. catch 之后还能继续链式调用。',
   2, 2, '字节,美团', 'Promise,catch,错误处理', 3),
  (172, 120, 'Promise 内部抛出的错误会影响到外部代码吗？',
   '请解释 Promise 的「错误吞掉」现象。',
   '1. 若未设置 catch，Promise 内部错误不会传到外层，即「吃掉」错误；\n2. 脚本不会因此终止，后续同步代码照常执行；\n3. Node 可用 unhandledRejection 事件监听未捕获的 reject；\n4. 但下一轮事件循环抛出的错误会冒泡到最外层；\n5. 因此建议 Promise 后始终跟 catch 处理错误。',
   3, 2, '阿里,字节', 'Promise,unhandledRejection,错误', 4);
