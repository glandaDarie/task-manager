import { CreateTaskDTO, UpdateTaskDTO, TaskResponseDTO, PaginatedTaskResponseDTO } from '../../src/dtos/TaskDTO.js';
import { Task } from '../../src/entities/Task.js';

describe('TaskDTO', () => {
  describe('CreateTaskDTO', () => {
    it('should create DTO with valid data', () => {
      const data = {
        title: 'Test Task',
        description: 'This is a test task'
      };
      
      const dto = new CreateTaskDTO(data);
      
      expect(dto.title).toBe('Test Task');
      expect(dto.description).toBe('This is a test task');
    });

    it('should trim title and description', () => {
      const dto = new CreateTaskDTO({
        title: '  Test Task  ',
        description: '  Description  '
      });
      
      expect(dto.title).toBe('Test Task');
      expect(dto.description).toBe('Description');
    });

    it('should throw error if title is missing', () => {
      expect(() => {
        new CreateTaskDTO({ description: 'Description' });
      }).toThrow('Title is required');
    });

    it('should throw error if title is empty', () => {
      expect(() => {
        new CreateTaskDTO({ title: '   ', description: 'Description' });
      }).toThrow('Title cannot be empty');
    });

    it('should throw error if description is missing', () => {
      expect(() => {
        new CreateTaskDTO({ title: 'Title' });
      }).toThrow('Description is required');
    });

    it('should throw error if description is empty', () => {
      expect(() => {
        new CreateTaskDTO({ title: 'Title', description: '   ' });
      }).toThrow('Description cannot be empty');
    });
  });

  describe('UpdateTaskDTO', () => {
    it('should create DTO with title update', () => {
      const dto = new UpdateTaskDTO({ title: 'Updated Title' });
      
      expect(dto.title).toBe('Updated Title');
      expect(dto.description).toBeUndefined();
      expect(dto.completed).toBeUndefined();
    });

    it('should create DTO with description update', () => {
      const dto = new UpdateTaskDTO({ description: 'Updated Description' });
      
      expect(dto.description).toBe('Updated Description');
      expect(dto.title).toBeUndefined();
    });

    it('should create DTO with completed update', () => {
      const dto = new UpdateTaskDTO({ completed: true });
      
      expect(dto.completed).toBe(true);
    });

    it('should create DTO with multiple fields', () => {
      const dto = new UpdateTaskDTO({
        title: 'New Title',
        description: 'New Description',
        completed: true
      });
      
      expect(dto.title).toBe('New Title');
      expect(dto.description).toBe('New Description');
      expect(dto.completed).toBe(true);
    });

    it('should throw error if no fields provided', () => {
      expect(() => {
        new UpdateTaskDTO({});
      }).toThrow('At least one field');
    });

    it('should throw error if title is empty', () => {
      expect(() => {
        new UpdateTaskDTO({ title: '   ' });
      }).toThrow('Title cannot be empty');
    });

    it('should throw error if completed is not boolean', () => {
      expect(() => {
        new UpdateTaskDTO({ completed: 'true' });
      }).toThrow('Completed must be a boolean');
    });
  });

  describe('TaskResponseDTO', () => {
    it('should create response DTO from task entity', () => {
      const task = new Task({
        userId: 'user-123',
        title: 'Test Task',
        description: 'Description'
      });
      
      const dto = new TaskResponseDTO(task);
      
      expect(dto).toHaveProperty('id');
      expect(dto).toHaveProperty('userId', 'user-123');
      expect(dto).toHaveProperty('title', 'Test Task');
      expect(dto).toHaveProperty('description', 'Description');
      expect(dto).toHaveProperty('completed', false);
      expect(dto).toHaveProperty('createdAt');
      expect(dto).toHaveProperty('updatedAt');
    });
  });

  describe('PaginatedTaskResponseDTO', () => {
    it('should create paginated response with correct structure', () => {
      const tasks = [
        new Task({ userId: 'user-1', title: 'Task 1', description: 'Desc 1' }),
        new Task({ userId: 'user-1', title: 'Task 2', description: 'Desc 2' })
      ];
      
      const dto = new PaginatedTaskResponseDTO(tasks, 10, 1, 5);
      
      expect(dto.tasks).toHaveLength(2);
      expect(dto.pagination).toHaveProperty('total', 10);
      expect(dto.pagination).toHaveProperty('page', 1);
      expect(dto.pagination).toHaveProperty('limit', 5);
      expect(dto.pagination).toHaveProperty('totalPages', 2);
      expect(dto.pagination).toHaveProperty('hasNext', true);
      expect(dto.pagination).toHaveProperty('hasPrev', false);
    });

    it('should indicate no next page on last page', () => {
      const tasks = [];
      const dto = new PaginatedTaskResponseDTO(tasks, 10, 2, 5);
      
      expect(dto.pagination.hasNext).toBe(false);
    });

    it('should indicate previous page exists when not on first page', () => {
      const tasks = [];
      const dto = new PaginatedTaskResponseDTO(tasks, 10, 2, 5);
      
      expect(dto.pagination.hasPrev).toBe(true);
    });
  });
});
