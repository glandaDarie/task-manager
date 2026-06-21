import express from 'express';

export function createTaskRoutes(taskController) {
  const router = express.Router();

  router.post('/', (req, res) => taskController.createTask(req, res));
  router.get('/', (req, res) => taskController.getUserTasks(req, res));
  router.get('/:id', (req, res) => taskController.getTaskById(req, res));
  router.put('/:id', (req, res) => taskController.updateTask(req, res));
  router.delete('/:id', (req, res) => taskController.deleteTask(req, res));

  return router;
}
