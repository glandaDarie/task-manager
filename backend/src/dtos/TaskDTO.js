export class CreateTaskDTO {
  constructor(data) {
    this.validate(data);
    this.title = data.title.trim();
    this.description = data.description.trim();
  }

  validate(data) {
    const errors = [];

    if (!data.title || typeof data.title !== 'string') {
      errors.push('Title is required and must be a string');
    } else if (data.title.trim().length === 0) {
      errors.push('Title cannot be empty');
    }

    if (!data.description || typeof data.description !== 'string') {
      errors.push('Description is required and must be a string');
    } else if (data.description.trim().length === 0) {
      errors.push('Description cannot be empty');
    }

    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }
  }
}

export class UpdateTaskDTO {
  constructor(data) {
    this.validate(data);
    
    if (data.title !== undefined) {
      this.title = data.title.trim();
    }
    
    if (data.description !== undefined) {
      this.description = data.description.trim();
    }
    
    if (data.completed !== undefined) {
      this.completed = data.completed;
    }
  }

  validate(data) {
    const errors = [];

    if (data.title === undefined && data.description === undefined && data.completed === undefined) {
      errors.push('At least one field (title, description, or completed) must be provided for update');
    }

    if (data.title !== undefined) {
      if (typeof data.title !== 'string') {
        errors.push('Title must be a string');
      } else if (data.title.trim().length === 0) {
        errors.push('Title cannot be empty');
      }
    }

    if (data.description !== undefined) {
      if (typeof data.description !== 'string') {
        errors.push('Description must be a string');
      } else if (data.description.trim().length === 0) {
        errors.push('Description cannot be empty');
      }
    }

    if (data.completed !== undefined && typeof data.completed !== 'boolean') {
      errors.push('Completed must be a boolean');
    }

    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }
  }
}

export class TaskResponseDTO {
  constructor(task) {
    this.id = task.id;
    this.userId = task.userId;
    this.title = task.title;
    this.description = task.description;
    this.completed = task.completed;
    this.createdAt = task.createdAt;
    this.updatedAt = task.updatedAt;
  }
}

export class PaginatedTaskResponseDTO {
  constructor(tasks, total, page, limit) {
    this.tasks = tasks.map(task => new TaskResponseDTO(task));
    this.pagination = {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNext: page < Math.ceil(total / limit),
      hasPrev: page > 1
    };
  }
}
