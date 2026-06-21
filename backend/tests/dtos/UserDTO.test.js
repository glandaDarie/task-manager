import { RegisterUserDTO, LoginUserDTO, UserResponseDTO } from '../../src/dtos/UserDTO.js';
import { User } from '../../src/entities/User.js';

describe('UserDTO', () => {
  describe('RegisterUserDTO', () => {
    it('should create DTO with valid data', () => {
      const data = {
        username: 'testuser',
        password: 'password123'
      };
      
      const dto = new RegisterUserDTO(data);
      
      expect(dto.username).toBe('testuser');
      expect(dto.password).toBe('password123');
    });

    it('should trim username', () => {
      const dto = new RegisterUserDTO({
        username: '  testuser  ',
        password: 'password123'
      });
      
      expect(dto.username).toBe('testuser');
    });

    it('should throw error if username is missing', () => {
      expect(() => {
        new RegisterUserDTO({ password: 'password123' });
      }).toThrow('Username is required');
    });

    it('should throw error if username is empty', () => {
      expect(() => {
        new RegisterUserDTO({ username: '   ', password: 'password123' });
      }).toThrow('Username cannot be empty');
    });

    it('should throw error if password is missing', () => {
      expect(() => {
        new RegisterUserDTO({ username: 'testuser' });
      }).toThrow('Password is required');
    });

    it('should throw error if password is less than 8 characters', () => {
      expect(() => {
        new RegisterUserDTO({ username: 'testuser', password: 'short' });
      }).toThrow('Password must be at least 8 characters long');
    });

    it('should accept password with exactly 8 characters', () => {
      const dto = new RegisterUserDTO({
        username: 'testuser',
        password: '12345678'
      });
      
      expect(dto.password).toBe('12345678');
    });
  });

  describe('LoginUserDTO', () => {
    it('should create DTO with valid data', () => {
      const data = {
        username: 'testuser',
        password: 'password123'
      };
      
      const dto = new LoginUserDTO(data);
      
      expect(dto.username).toBe('testuser');
      expect(dto.password).toBe('password123');
    });

    it('should trim username', () => {
      const dto = new LoginUserDTO({
        username: '  testuser  ',
        password: 'password123'
      });
      
      expect(dto.username).toBe('testuser');
    });

    it('should throw error if username is missing', () => {
      expect(() => {
        new LoginUserDTO({ password: 'password123' });
      }).toThrow('Username is required');
    });

    it('should throw error if password is missing', () => {
      expect(() => {
        new LoginUserDTO({ username: 'testuser' });
      }).toThrow('Password is required');
    });
  });

  describe('UserResponseDTO', () => {
    it('should create safe user object without password', () => {
      const user = new User({
        username: 'testuser',
        password: 'hashedpassword'
      });
      
      const dto = new UserResponseDTO(user);
      
      expect(dto).toHaveProperty('id');
      expect(dto).toHaveProperty('username', 'testuser');
      expect(dto).toHaveProperty('createdAt');
      expect(dto).not.toHaveProperty('password');
    });
  });
});
