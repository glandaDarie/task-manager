import express from 'express';

export function createUserRoutes(userController) {
  const router = express.Router();

  router.post('/register', (req, res) => userController.register(req, res));
  router.post('/login', (req, res) => userController.login(req, res));
  router.get('/:id', (req, res) => userController.getUserById(req, res));
  router.get('/', (req, res) => userController.getAllUsers(req, res));

  return router;
}
