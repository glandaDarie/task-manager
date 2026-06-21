import { User } from '../../src/entities/User.js';

describe('User Entity', () => {
  describe('constructor', () => {
    it('should create a user with valid data', () => {
      const userData = {
        username: 'testuser',
        password: 'hashedpassword123'
      };
      
      const user = new User(userData);
      
      expect(user.username).toBe('testuser');
      expect(user.password).toBe('hashedpassword123');
      expect(user.id).toBeDefined();
      expect(user.createdAt).toBeInstanceOf(Date);
    });

    it('should throw error if username is missing', () => {
      expect(() => {
        new User({ password: 'password123' });
      }).toThrow('Username is required');
    });

    it('should throw error if username is empty', () => {
      expect(() => {
        new User({ username: '   ', password: 'password123' });
      }).toThrow('Username cannot be empty');
    });

    it('should throw error if password is missing', () => {
      expect(() => {
        new User({ username: 'testuser' });
      }).toThrow('Password is required');
    });

    it('should use provided id if given', () => {
      const user = new User({
        id: 'custom-id',
        username: 'testuser',
        password: 'password123'
      });
      
      expect(user.id).toBe('custom-id');
    });
  });

  describe('hashPassword', () => {
    it('should hash password correctly', async () => {
      const plainPassword = 'mypassword123';
      const hashedPassword = await User.hashPassword(plainPassword);
      
      expect(hashedPassword).toBeDefined();
      expect(hashedPassword).not.toBe(plainPassword);
      expect(hashedPassword.length).toBeGreaterThan(20);
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching passwords', async () => {
      const plainPassword = 'mypassword123';
      const hashedPassword = await User.hashPassword(plainPassword);
      
      const isMatch = await User.comparePassword(plainPassword, hashedPassword);
      expect(isMatch).toBe(true);
    });

    it('should return false for non-matching passwords', async () => {
      const plainPassword = 'mypassword123';
      const hashedPassword = await User.hashPassword(plainPassword);
      
      const isMatch = await User.comparePassword('wrongpassword', hashedPassword);
      expect(isMatch).toBe(false);
    });
  });

  describe('toJSON', () => {
    it('should return plain object with all fields', () => {
      const user = new User({
        username: 'testuser',
        password: 'hashedpassword'
      });
      
      const json = user.toJSON();
      
      expect(json).toHaveProperty('id');
      expect(json).toHaveProperty('username', 'testuser');
      expect(json).toHaveProperty('password', 'hashedpassword');
      expect(json).toHaveProperty('createdAt');
    });
  });

  describe('toSafeObject', () => {
    it('should return object without password', () => {
      const user = new User({
        username: 'testuser',
        password: 'hashedpassword'
      });
      
      const safeObj = user.toSafeObject();
      
      expect(safeObj).toHaveProperty('id');
      expect(safeObj).toHaveProperty('username', 'testuser');
      expect(safeObj).toHaveProperty('createdAt');
      expect(safeObj).not.toHaveProperty('password');
    });
  });
});