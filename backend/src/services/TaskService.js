import { Task } from '../entities/Task.js';
import { CreateTaskDTO, UpdateTaskDTO, TaskResponseDTO, PaginatedTaskResponseDTO } from '../dtos/TaskDTO.js';
import logger from '../utils/logger.js';

export class TaskService {
  constructor(taskRepository) {
    this.taskRepository = taskRepository;
  }

  async createTask(userId, data) {
    const createDTO = new CreateTaskDTO(data);
    
    const task = new Task({
      userId,
      title: createDTO.title,
      description: createDTO.description
    });
    
    const createdTask = await this.taskRepository.create(task);
    logger.info('Task created in database', { taskId: createdTask.id, userId, title: createdTask.title });
    
    return new TaskResponseDTO(createdTask);
  }

  async getUserTasks(userId, page = 1, limit = 10) {
    const validPage = Math.max(1, parseInt(page) || 1);
    const validLimit = Math.max(1, Math.min(100, parseInt(limit) || 10));
    
    const { tasks, total } = await this.taskRepository.findByUserId(userId, validPage, validLimit);
    
    return new PaginatedTaskResponseDTO(tasks, total, validPage, validLimit);
  }

  async getTaskById(taskId, userId) {
    const task = await this.taskRepository.findById(taskId);
    
    if (!task) {
      return null;
    }
    
    if (task.userId !== userId) {
      throw new Error('Unauthorized: You do not own this task');
    }
    
    return new TaskResponseDTO(task);
  }

  async updateTask(taskId, userId, data) {
    const updateDTO = new UpdateTaskDTO(data);
    
    const existingTask = await this.taskRepository.findById(taskId);
    
    if (!existingTask) {
      return null;
    }
    
    if (existingTask.userId !== userId) {
      logger.warn('Unauthorized task update attempt', { taskId, userId, ownerId: existingTask.userId });
      throw new Error('Unauthorized: You do not own this task');
    }
    
    const updates = {};
    if (updateDTO.title !== undefined) updates.title = updateDTO.title;
    if (updateDTO.description !== undefined) updates.description = updateDTO.description;
    if (updateDTO.completed !== undefined) updates.completed = updateDTO.completed;
    
    const updatedTask = await this.taskRepository.update(taskId, updates);
    logger.info('Task updated in database', { taskId, userId, updates });
    
    return new TaskResponseDTO(updatedTask);
  }

  async markTaskAsCompleted(taskId, userId) {
    return await this.updateTask(taskId, userId, { completed: true });
  }

  async deleteTask(taskId, userId) {
    const task = await this.taskRepository.findById(taskId);
    
    if (!task) {
      return false;
    }
    
    if (task.userId !== userId) {
      logger.warn('Unauthorized task deletion attempt', { taskId, userId, ownerId: task.userId });
      throw new Error('Unauthorized: You do not own this task');
    }
    
    const result = await this.taskRepository.delete(taskId);
    logger.info('Task deleted from database', { taskId, userId });
    return result;
  }

  async getAllTasks() {
    const tasks = await this.taskRepository.findAll();
    return tasks.map(task => new TaskResponseDTO(task));
  }
}