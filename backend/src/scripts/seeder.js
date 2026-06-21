import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from '../entities/User.js';
import { Task } from '../entities/Task.js';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function seed() {
  const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'tasks.json');
  
  console.log('==============================================');
  console.log('Starting database seeding...');
  console.log('==============================================');
  logger.info('Database seeding started', { dataFile: DATA_FILE });

  try {
    console.log('Creating sample users...');
    
    const users = [];
    
    const alice = new User({
      username: 'alice',
      password: await User.hashPassword('password123')
    });
    users.push(alice);
    
    const bob = new User({
      username: 'bob',
      password: await User.hashPassword('securepass456')
    });
    users.push(bob);
    
    const charlie = new User({
      username: 'charlie',
      password: await User.hashPassword('mypassword789')
    });
    users.push(charlie);
    
    console.log(`✓ Created ${users.length} users`);
    logger.info('Sample users created', { count: users.length });

    console.log('Creating sample tasks...');
    
    const tasks = [];
    
    tasks.push(new Task({
      userId: alice.id,
      title: 'Complete project proposal',
      description: 'Write and submit the Q2 project proposal to the management team',
      completed: false
    }));
    
    tasks.push(new Task({
      userId: alice.id,
      title: 'Review pull requests',
      description: 'Review and merge pending pull requests from the development team',
      completed: false
    }));
    
    tasks.push(new Task({
      userId: alice.id,
      title: 'Update documentation',
      description: 'Update API documentation with new endpoints',
      completed: true
    }));
    
    tasks.push(new Task({
      userId: bob.id,
      title: 'Fix login bug',
      description: 'Investigate and fix the authentication issue reported by users',
      completed: false
    }));
    
    tasks.push(new Task({
      userId: bob.id,
      title: 'Optimize database queries',
      description: 'Improve performance of slow-running database queries',
      completed: false
    }));
    
    tasks.push(new Task({
      userId: bob.id,
      title: 'Setup CI/CD pipeline',
      description: 'Configure automated testing and deployment pipeline',
      completed: true
    }));
    
    tasks.push(new Task({
      userId: bob.id,
      title: 'Security audit',
      description: 'Perform security audit on the authentication system',
      completed: false
    }));
    
    tasks.push(new Task({
      userId: charlie.id,
      title: 'Design new landing page',
      description: 'Create mockups for the new product landing page',
      completed: false
    }));
    
    tasks.push(new Task({
      userId: charlie.id,
      title: 'User research',
      description: 'Conduct user interviews to gather feedback on the new features',
      completed: true
    }));
    
    tasks.push(new Task({
      userId: charlie.id,
      title: 'Create wireframes',
      description: 'Design wireframes for the mobile app redesign',
      completed: false
    }));
    
    tasks.push(new Task({
      userId: charlie.id,
      title: 'Brand guidelines',
      description: 'Update brand guidelines with new color palette and typography',
      completed: false
    }));
    
    console.log(`✓ Created ${tasks.length} tasks`);
    logger.info('Sample tasks created', { count: tasks.length });

    const data = {
      users: users.map(user => user.toJSON()),
      tasks: tasks.map(task => task.toJSON())
    };

    const dataDir = path.dirname(DATA_FILE);
    await fs.mkdir(dataDir, { recursive: true });

    await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    
    logger.info('Database seeded successfully', { dataFile: DATA_FILE, userCount: users.length, taskCount: tasks.length });
    console.log('==============================================');
    console.log('✓ Database seeded successfully!');
    console.log(`✓ Data written to: ${DATA_FILE}`);
    console.log('==============================================');
    console.log('\nSeeded users (username: password):');
    console.log('  - alice: password123');
    console.log('  - bob: securepass456');
    console.log('  - charlie: mypassword789');
    console.log('\nYou can now start the server with: npm start');
    console.log('==============================================');
    
  } catch (error) {
    logger.error('Database seeding failed', { error: error.message, stack: error.stack });
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seed();