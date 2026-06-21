import { Task } from '../../src/entities/Task.js';

describe('Task Entity', () => {
  describe('constructor', () => {
    it('should create a task with valid data', () => {
      const taskData = {
        userId: 'user-123',
        title: 'Test Task',
        description: 'This is a test task'
      };
      
      const task = new Task(taskData);
      
      expect(task.userId).toBe('user-123');
      expect(task.title).toBe('Test Task');
      expect(task.description).toBe('This is a test task');
      expect(task.completed).toBe(false);
      expect(task.id).toBeDefined();
      expect(task.createdAt).toBeInstanceOf(Date);
      expect(task.updatedAt).toBeInstanceOf(Date);
    });

    it('should throw error if userId is missing', () => {
      expect(() => {
        new Task({
          title: 'Test Task',
          description: 'Description'
        });
      }).toThrow('User ID is required');
    });

    it('should throw error if title is missing', () => {
      expect(() => {
        new Task({
          userId: 'user-123',
          description: 'Description'
        });
      }).toThrow('Title is required');
    });

    it('should throw error if title is empty', () => {
      expect(() => {
        new Task({
          userId: 'user-123',
          title: '   ',
          description: 'Description'
        });
      }).toThrow('Title cannot be empty');
    });

    it('should throw error if description is missing', () => {
      expect(() => {
        new Task({
          userId: 'user-123',
          title: 'Test Task'
        });
      }).toThrow('Description is required');
    });

    it('should throw error if description is empty', () => {
      expect(() => {
        new Task({
          userId: 'user-123',
          title: 'Test Task',
          description: '   '
        });
      }).toThrow('Description cannot be empty');
    });

    it('should accept completed status', () => {
      const task = new Task({
        userId: 'user-123',
        title: 'Test Task',
        description: 'Description',
        completed: true
      });
      
      expect(task.completed).toBe(true);
    });
  });

  describe('update', () => {
    it('should update title', () => {
      const task = new Task({
        userId: 'user-123',
        title: 'Old Title',
        description: 'Description'
      });
      
      const oldUpdatedAt = task.updatedAt;
      
      task.update({ title: 'New Title' });
      
      expect(task.title).toBe('New Title');
      expect(task.updatedAt).not.toBe(oldUpdatedAt);
    });

    it('should update description', () => {
      const task = new Task({
        userId: 'user-123',
        title: 'Title',
        description: 'Old Description'
      });
      
      task.update({ description: 'New Description' });
      
      expect(task.description).toBe('New Description');
    });

    it('should update completed status', () => {
      const task = new Task({
        userId: 'user-123',
        title: 'Title',
        description: 'Description'
      });
      
      task.update({ completed: true });
      
      expect(task.completed).toBe(true);
    });

    it('should throw error for empty title', () => {
      const task = new Task({
        userId: 'user-123',
        title: 'Title',
        description: 'Description'
      });
      
      expect(() => {
        task.update({ title: '   ' });
      }).toThrow('Title must be a non-empty string');
    });

    it('should throw error for invalid completed type', () => {
      const task = new Task({
        userId: 'user-123',
        title: 'Title',
        description: 'Description'
      });
      
      expect(() => {
        task.update({ completed: 'true' });
      }).toThrow('Completed must be a boolean');
    });
  });

  describe('toJSON', () => {
    it('should return plain object with all fields', () => {
      const task = new Task({
        userId: 'user-123',
        title: 'Test Task',
        description: 'Description'
      });
      
      const json = task.toJSON();
      
      expect(json).toHaveProperty('id');
      expect(json).toHaveProperty('userId', 'user-123');
      expect(json).toHaveProperty('title', 'Test Task');
      expect(json).toHaveProperty('description', 'Description');
      expect(json).toHaveProperty('completed', false);
      expect(json).toHaveProperty('createdAt');
      expect(json).toHaveProperty('updatedAt');
    });
  });
});
