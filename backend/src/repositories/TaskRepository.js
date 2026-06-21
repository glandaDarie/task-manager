import { Task } from '../entities/Task.js';
import { readData, writeData } from '../utils/helpers/file.js';

export class TaskRepository {
  constructor(dataFilePath) {
    this.dataFilePath = dataFilePath;
  }

  async findById(id) {
    const data = await readData(this.dataFilePath);
    const taskData = data.tasks.find(t => t.id === id);
    
    if (!taskData) {
      return null;
    }
    
    return new Task({
      ...taskData,
      createdAt: new Date(taskData.createdAt),
      updatedAt: new Date(taskData.updatedAt)
    });
  }

  async findByUserId(userId, page = 1, limit = 10) {
    const data = await readData(this.dataFilePath);
    const userTasks = data.tasks.filter(t => t.userId === userId);
    
    const total = userTasks.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedTasks = userTasks
      .slice(startIndex, endIndex)
      .map(taskData => new Task({
        ...taskData,
        createdAt: new Date(taskData.createdAt),
        updatedAt: new Date(taskData.updatedAt)
      }));
    
    return {
      tasks: paginatedTasks,
      total
    };
  }

  async findAll() {
    const data = await readData(this.dataFilePath);
    return data.tasks.map(taskData => new Task({
      ...taskData,
      createdAt: new Date(taskData.createdAt),
      updatedAt: new Date(taskData.updatedAt)
    }));
  }

  async create(task) {
    const data = await readData(this.dataFilePath);
    
    data.tasks.push(task.toJSON());
    await writeData(this.dataFilePath, data);
    
    return task;
  }

  async update(id, updates) {
    const data = await readData(this.dataFilePath);
    const index = data.tasks.findIndex(t => t.id === id);
    
    if (index === -1) {
      return null;
    }
    
    const task = new Task({
      ...data.tasks[index],
      createdAt: new Date(data.tasks[index].createdAt),
      updatedAt: new Date(data.tasks[index].updatedAt)
    });
    
    task.update(updates);
    data.tasks[index] = task.toJSON();
    await writeData(this.dataFilePath, data);
    
    return task;
  }

  async delete(id) {
    const data = await readData(this.dataFilePath);
    const index = data.tasks.findIndex(t => t.id === id);
    
    if (index === -1) {
      return false;
    }
    
    data.tasks.splice(index, 1);
    await writeData(this.dataFilePath, data);
    
    return true;
  }

  async deleteByUserId(userId) {
    const data = await readData(this.dataFilePath);
    const initialLength = data.tasks.length;
    
    data.tasks = data.tasks.filter(t => t.userId !== userId);
    await writeData(this.dataFilePath, data);
    
    return initialLength - data.tasks.length;
  }
}