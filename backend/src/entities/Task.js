import { v4 as uuidv4 } from 'uuid';

export class Task {
  constructor(data) {
    this.validate(data);
    
    this.id = data.id || uuidv4();
    this.userId = data.userId;
    this.title = data.title;
    this.description = data.description;
    this.completed = data.completed || false;
    this.createdAt = data.createdAt || new Date();
    this.updatedAt = data.updatedAt || new Date();
  }

  validate(data) {
    if (!data.userId || typeof data.userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!data.title || typeof data.title !== 'string') {
      throw new Error('Title is required and must be a string');
    }
    
    if (data.title.trim().length === 0) {
      throw new Error('Title cannot be empty');
    }
    
    if (!data.description || typeof data.description !== 'string') {
      throw new Error('Description is required and must be a string');
    }
    
    if (data.description.trim().length === 0) {
      throw new Error('Description cannot be empty');
    }
    
    if (data.completed !== undefined && typeof data.completed !== 'boolean') {
      throw new Error('Completed must be a boolean');
    }
  }

  update(updates) {
    if (updates.title !== undefined) {
      if (typeof updates.title !== 'string' || updates.title.trim().length === 0) {
        throw new Error('Title must be a non-empty string');
      }
      this.title = updates.title;
    }
    
    if (updates.description !== undefined) {
      if (typeof updates.description !== 'string' || updates.description.trim().length === 0) {
        throw new Error('Description must be a non-empty string');
      }
      this.description = updates.description;
    }
    
    if (updates.completed !== undefined) {
      if (typeof updates.completed !== 'boolean') {
        throw new Error('Completed must be a boolean');
      }
      this.completed = updates.completed;
    }
    
    this.updatedAt = new Date();
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      title: this.title,
      description: this.description,
      completed: this.completed,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}