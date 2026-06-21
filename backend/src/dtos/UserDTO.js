export class RegisterUserDTO {
  constructor(data) {
    this.validate(data);
    this.username = data.username.trim();
    this.password = data.password;
  }

  validate(data) {
    const errors = [];

    if (!data.username || typeof data.username !== 'string') {
      errors.push('Username is required and must be a string');
    } else if (data.username.trim().length === 0) {
      errors.push('Username cannot be empty');
    }

    if (!data.password || typeof data.password !== 'string') {
      errors.push('Password is required and must be a string');
    } else if (data.password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }
  }
}

export class LoginUserDTO {
  constructor(data) {
    this.validate(data);
    this.username = data.username.trim();
    this.password = data.password;
  }

  validate(data) {
    const errors = [];

    if (!data.username || typeof data.username !== 'string') {
      errors.push('Username is required');
    } else if (data.username.trim().length === 0) {
      errors.push('Username cannot be empty');
    }

    if (!data.password || typeof data.password !== 'string') {
      errors.push('Password is required');
    }

    if (errors.length > 0) {
      throw new Error(errors.join('; '));
    }
  }
}

export class UserResponseDTO {
  constructor(user) {
    this.id = user.id;
    this.username = user.username;
    this.createdAt = user.createdAt;
  }
}