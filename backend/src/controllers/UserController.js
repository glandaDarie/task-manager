import logger from '../utils/logger.js';

export class UserController {
  constructor(userService) {
    this.userService = userService;
  }

  async register(req, res) {
    try {
      const user = await this.userService.register(req.body);
      logger.info('User registered successfully', { userId: user.id, username: user.username });
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: user
      });
    } catch (error) {
      if (error.message.includes('already exists') || 
          error.message.includes('required') ||
          error.message.includes('at least 8 characters')) {
        logger.warn('User registration failed - validation error', { error: error.message, username: req.body.username });
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      logger.error('User registration failed', { error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'An error occurred during registration'
      });
    }
  }

  async login(req, res) {
    try {
      const user = await this.userService.login(req.body);
      logger.info('User logged in successfully', { userId: user.id, username: user.username });
      
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: user
      });
    } catch (error) {
      if (error.message.includes('Invalid username or password')) {
        logger.warn('Login failed - invalid credentials', { username: req.body.username });
        return res.status(401).json({
          success: false,
          message: 'Invalid username or password'
        });
      }
      
      if (error.message.includes('required')) {
        logger.warn('Login failed - validation error', { error: error.message });
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      logger.error('Login failed', { error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'An error occurred during login'
      });
    }
  }

  async getUserById(req, res) {
    try {
      const { id } = req.params;
      const user = await this.userService.getUserById(id);
      
      if (!user) {
        logger.warn('User not found', { userId: id });
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      
      logger.info('User fetched successfully', { userId: id });
      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      logger.error('Failed to fetch user', { userId: req.params.id, error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'An error occurred while fetching user'
      });
    }
  }

  async getAllUsers(req, res) {
    try {
      const users = await this.userService.getAllUsers();
      logger.info('All users fetched successfully', { count: users.length });
      
      res.status(200).json({
        success: true,
        data: users
      });
    } catch (error) {
      logger.error('Failed to fetch all users', { error: error.message, stack: error.stack });
      res.status(500).json({
        success: false,
        message: 'An error occurred while fetching users'
      });
    }
  }
}
