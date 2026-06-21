import { User } from '../entities/User.js';
import { readData, writeData } from '../utils/helpers/file.js';

export class UserRepository {
  constructor(dataFilePath) {
    this.dataFilePath = dataFilePath;
  }

  async findById(id) {
    const data = await readData(this.dataFilePath);
    const userData = data.users.find(u => u.id === id);
    
    if (!userData) {
      return null;
    }
    
    return new User({
      ...userData,
      createdAt: new Date(userData.createdAt)
    });
  }

  async findByUsername(username) {
    const data = await readData(this.dataFilePath);
    const userData = data.users.find(u => u.username === username);
    
    if (!userData) {
      return null;
    }
    
    return new User({
      ...userData,
      createdAt: new Date(userData.createdAt)
    });
  }

  async findAll() {
    const data = await readData(this.dataFilePath);
    return data.users.map(userData => new User({
      ...userData,
      createdAt: new Date(userData.createdAt)
    }));
  }

  async create(user) {
    const data = await readData(this.dataFilePath);
    
    const existingUser = data.users.find(u => u.username === user.username);
    if (existingUser) {
      throw new Error('Username already exists');
    }
    
    data.users.push(user.toJSON());
    await writeData(this.dataFilePath, data);
    
    return user;
  }

  async update(id, updates) {
    const data = await readData(this.dataFilePath);
    const index = data.users.findIndex(u => u.id === id);
    
    if (index === -1) {
      return null;
    }
    
    data.users[index] = {
      ...data.users[index],
      ...updates
    };
    
    await writeData(this.dataFilePath, data);
    
    return new User({
      ...data.users[index],
      createdAt: new Date(data.users[index].createdAt)
    });
  }

  async delete(id) {
    const data = await readData(this.dataFilePath);
    const index = data.users.findIndex(u => u.id === id);
    
    if (index === -1) {
      return false;
    }
    
    data.users.splice(index, 1);
    await writeData(this.dataFilePath, data);
    
    return true;
  }
}