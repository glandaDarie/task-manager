import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

export class User {
  constructor(data) {
    this.validate(data);
    
    this.id = data.id || uuidv4();
    this.username = data.username;
    this.password = data.password;
    this.createdAt = data.createdAt || new Date();
  }

  validate(data) {
    if (!data.username || typeof data.username !== 'string') {
      throw new Error('Username is required and must be a string');
    }
    
    if (data.username.trim().length === 0) {
      throw new Error('Username cannot be empty');
    }
    
    if (!data.password || typeof data.password !== 'string') {
      throw new Error('Password is required and must be a string');
    }
  }

  static async hashPassword(plainPassword) {
    const saltRounds = 10;
    return await bcrypt.hash(plainPassword, saltRounds);
  }

  static async comparePassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  toJSON() {
    return {
      id: this.id,
      username: this.username,
      password: this.password,
      createdAt: this.createdAt
    };
  }

  toSafeObject() {
    return {
      id: this.id,
      username: this.username,
      createdAt: this.createdAt
    };
  }
}