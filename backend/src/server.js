import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from './utils/logger.js';

import { UserRepository } from './repositories/UserRepository.js';
import { TaskRepository } from './repositories/TaskRepository.js';
import { UserService } from './services/UserService.js';
import { TaskService } from './services/TaskService.js';
import { UserController } from './controllers/UserController.js';
import { TaskController } from './controllers/TaskController.js';
import { createUserRoutes } from './routes/userRoutes.js';
import { createTaskRoutes } from './routes/taskRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, '..', 'data', 'tasks.json');

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('HTTP Request', {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
  });
  next();
});

app.use(express.static(path.join(__dirname, '..', 'public')));

const userRepository = new UserRepository(DATA_FILE);
const taskRepository = new TaskRepository(DATA_FILE);

const userService = new UserService(userRepository);
const taskService = new TaskService(taskRepository);

const userController = new UserController(userService);
const taskController = new TaskController(taskService);

const userRoutes = createUserRoutes(userController);
const taskRoutes = createTaskRoutes(taskController);

app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running normally',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/v1/users', userRoutes);
app.use('/api/v1/tasks', taskRoutes);

app.use('/api/*', (req, res) => {
  logger.warn('API endpoint not found', { method: req.method, url: req.url });
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

app.use((err, req, res, next) => {
  logger.error('Unhandled error', {
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.url
  });
  
  res.status(500).json({
    success: false,
    message: 'An unexpected error occurred',
    ...(process.env.NODE_ENV === 'development' && { error: err.message })
  });
});

app.listen(PORT, () => {
  logger.info('Server started', {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    apiVersion: 'v1',
    dataFile: DATA_FILE
  });
  console.log(`==============================================`);
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`API Version: v1`);
  console.log(`==============================================`);
});

export default app;
