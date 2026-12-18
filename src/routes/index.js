import Router from '@koa/router';
import { ping, info } from '../controllers/healthController.js';
import { status } from '../controllers/dbController.js';
import { resources } from '../services/resources.js';
import { createCrudService } from '../services/crudService.js';
import { createCrudController } from '../controllers/crudController.js';

const router = new Router({ prefix: '/api' });

router.get('/ping', ping);
router.get('/health', info);
router.get('/db/status', status);

// 为每张表挂载 RESTful CRUD 路由
function mountCrud(basePath, controller) {
  router.get(basePath, controller.list);
  router.get(`${basePath}/:id`, controller.get);
  router.post(basePath, controller.create);
  router.put(`${basePath}/:id`, controller.update);
  router.delete(`${basePath}/:id`, controller.remove);
}

const routePaths = {
  categories: '/categories',
  subcategories: '/subcategories',
  points: '/points',
  questions: '/questions',
};

for (const [name, path] of Object.entries(routePaths)) {
  const resource = resources[name];
  const controller = createCrudController(createCrudService(resource));
  mountCrud(path, controller);
}

export default router;
