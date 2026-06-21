import logger from '../utils/logger.js';

export class TaskController {
  constructor(taskService) {
    this.taskService = taskService;
  }

  async createTask(req, res) {
    try {
      const userId = req.body.userId;
      
      if (!userId) {
        logger.warn('Task creation failed - missing userId');
        return res.status(400).json({
          success: false,
          message: 'User ID is required'
        });
      }
      
      const task = await this.taskService.createTask(userId, req.body);
      logger.info('Task created successfully', { taskId: task.id, userId, title: task.title });
      
      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: task
      });
    } catch (error) {
      if (error.message.includes('required') || 
          error.message.includes('cannot be empty')) {
        logger.warn('Task creation failed - validation error', { error: error.message, userId: req.body.userId });
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      logger.error('Task creation failed', { error: error.message, stack: error.stack, userId: req.body.userId });
      res.status(500).json({
        success: false,
        message: 'An error occurred while creating the task'
      });
    }
  }

  async getUserTasks(req, res) {
    try {
      const { userId, page = 1, limit = 10 } = req.query;
      
      if (!userId) {
        logger.warn('Fetch user tasks failed - missing userId');
        return res.status(400).json({
          success: false,
          message: 'User ID is required'
        });
      }
      
      const result = await this.taskService.getUserTasks(userId, page, limit);
      logger.info('User tasks fetched successfully', { userId, page, limit, totalTasks: result.total });
      
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      logger.error('Failed to fetch user tasks', { userId: req.query.userId, error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'An error occurred while fetching tasks'
      });
    }
  }

  async getTaskById(req, res) {
    try {
      const { id } = req.params;
      const { userId } = req.query;
      
      if (!userId) {
        logger.warn('Fetch task by ID failed - missing userId', { taskId: id });
        return res.status(400).json({
          success: false,
          message: 'User ID is required'
        });
      }
      
      const task = await this.taskService.getTaskById(id, userId);
      
      if (!task) {
        logger.warn('Task not found', { taskId: id, userId });
        return res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }
      
      logger.info('Task fetched successfully', { taskId: id, userId });
      res.status(200).json({
        success: true,
        data: task
      });
    } catch (error) {
      if (error.message.includes('Unauthorized')) {
        logger.warn('Unauthorized task access attempt', { taskId: req.params.id, userId: req.query.userId });
        return res.status(403).json({
          success: false,
          message: error.message
        });
      }
      
      logger.error('Failed to fetch task', { taskId: req.params.id, error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'An error occurred while fetching the task'
      });
    }
  }

  async updateTask(req, res) {
    try {
      const { id } = req.params;
      const userId = req.body.userId;
      
      if (!userId) {
        logger.warn('Task update failed - missing userId', { taskId: id });
        return res.status(400).json({
          success: false,
          message: 'User ID is required'
        });
      }
      
      const task = await this.taskService.updateTask(id, userId, req.body);
      
      if (!task) {
        logger.warn('Task update failed - task not found', { taskId: id, userId });
        return res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }
      
      logger.info('Task updated successfully', { taskId: id, userId });
      res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: task
      });
    } catch (error) {
      if (error.message.includes('Unauthorized')) {
        logger.warn('Unauthorized task update attempt', { taskId: req.params.id, userId: req.body.userId });
        return res.status(403).json({
          success: false,
          message: error.message
        });
      }
      
      if (error.message.includes('required') || 
          error.message.includes('cannot be empty') ||
          error.message.includes('must be')) {
        logger.warn('Task update failed - validation error', { taskId: req.params.id, error: error.message });
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      logger.error('Task update failed', { taskId: req.params.id, error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'An error occurred while updating the task'
      });
    }
  }

  async deleteTask(req, res) {
    try {
      const { id } = req.params;
      const { userId } = req.query;
      
      if (!userId) {
        logger.warn('Task deletion failed - missing userId', { taskId: id });
        return res.status(400).json({
          success: false,
          message: 'User ID is required'
        });
      }
      
      const deleted = await this.taskService.deleteTask(id, userId);
      
      if (!deleted) {
        logger.warn('Task deletion failed - task not found', { taskId: id, userId });
        return res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }
      
      logger.info('Task deleted successfully', { taskId: id, userId });
      res.status(200).json({
        success: true,
        message: 'Task deleted successfully'
      });
    } catch (error) {
      if (error.message.includes('Unauthorized')) {
        logger.warn('Unauthorized task deletion attempt', { taskId: req.params.id, userId: req.query.userId });
        return res.status(403).json({
          success: false,
          message: error.message
        });
      }
      
      logger.error('Task deletion failed', { taskId: req.params.id, error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'An error occurred while deleting the task'
      });
    }
  }
}
