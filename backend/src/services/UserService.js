import { User } from '../entities/User.js';
import { RegisterUserDTO, LoginUserDTO, UserResponseDTO } from '../dtos/UserDTO.js';
import logger from '../utils/logger.js';

export class UserService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async register(data) {
    const registerDTO = new RegisterUserDTO(data);
    
    const existingUser = await this.userRepository.findByUsername(registerDTO.username);
    if (existingUser) {
      logger.warn('Registration attempt with existing username', { username: registerDTO.username });
      throw new Error('Username already exists');
    }
    
    const hashedPassword = await User.hashPassword(registerDTO.password);
    
    const user = new User({
      username: registerDTO.username,
      password: hashedPassword
    });
    
    const createdUser = await this.userRepository.create(user);
    logger.info('User created in database', { userId: createdUser.id, username: createdUser.username });
    
    return new UserResponseDTO(createdUser);
  }

  async login(data) {
    const loginDTO = new LoginUserDTO(data);
    
    const user = await this.userRepository.findByUsername(loginDTO.username);
    
    if (!user) {
      logger.warn('Login attempt with non-existent username', { username: loginDTO.username });
      throw new Error('Invalid username or password');
    }
    
    const isPasswordValid = await User.comparePassword(loginDTO.password, user.password);
    
    if (!isPasswordValid) {
      logger.warn('Login attempt with invalid password', { username: loginDTO.username });
      throw new Error('Invalid username or password');
    }
    
    logger.info('User authenticated successfully', { userId: user.id, username: user.username });
    return new UserResponseDTO(user);
  }

  async getUserById(id) {
    const user = await this.userRepository.findById(id);
    
    if (!user) {
      return null;
    }
    
    return new UserResponseDTO(user);
  }

  async getAllUsers() {
    const users = await this.userRepository.findAll();
    return users.map(user => new UserResponseDTO(user));
  }

  async deleteUser(id) {
    return await this.userRepository.delete(id);
  }
}