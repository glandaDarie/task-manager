# Task Manager Backend

This backend provides RESTful APIs for user authentication and task management with comprehensive type safety validation, manual dependency injection, and unit testing.

## Project Structure

```
backend/
├── src/
│   ├── entities/           # Domain entities with validation
│   │   ├── User.js
│   │   └── Task.js
│   ├── dtos/               # Data Transfer Objects for type safety
│   │   ├── UserDTO.js
│   │   └── TaskDTO.js
│   ├── repositories/       # Data access layer
│   │   ├── UserRepository.js
│   │   └── TaskRepository.js
│   ├── services/           # Business logic layer
│   │   ├── UserService.js
│   │   └── TaskService.js
│   ├── controllers/        # HTTP request handlers
│   │   ├── UserController.js
│   │   └── TaskController.js
│   ├── routes/             # Route definitions
│   │   ├── userRoutes.js
│   │   └── taskRoutes.js
│   ├── scripts/            # Utility scripts
│   │   └── seeder.js
│   └── server.js           # Application entry point
├── tests/                  # Unit tests (Jest)
│   ├── entities/
│   └── dtos/
├── data/                   # JSON database
│   └── tasks.json
├── public/                 # Static frontend files
├── jest.config.js
├── package.json
├── Dockerfile
└── README.md
```

## Installation

### Prerequisites

- Node.js (v16 or higher)
- npm (v7 or higher)

### Install Dependencies

```bash
cd backend
npm install
```

Production dependencies: express, cors, helmet, bcrypt, express-rate-limit, uuid
Development dependencies: jest, nodemon, eslint

## Running the Application

### Development Mode (with auto-reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

Server starts on **http://localhost:3000**

### Verify Server

```bash
curl http://localhost:3000/api/v1/health
```

## Seeding the Database for Development

Populate the JSON database with sample users and tasks:

```bash
npm run seed
```

Sample credentials:
- Username: `alice`, Password: `password123`
- Username: `bob`, Password: `securepass456`
- Username: `charlie`, Password: `mypassword789`

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

Coverage reports are generated in the `coverage/` directory.

## API Documentation

### Base URL

```
http://localhost:3000/api/v1
```

### Authentication Endpoints

#### Register User

**POST** `/api/v1/users/register`

Request:
```json
{
  "username": "john_doe",
  "password": "securepass123"
}
```

Response (201):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "uuid-here",
    "username": "john_doe",
    "createdAt": "2026-06-21T10:30:00.000Z"
  }
}
```

Validation: Username required, Password minimum 8 characters

#### Login User

**POST** `/api/v1/users/login`

Request:
```json
{
  "username": "john_doe",
  "password": "securepass123"
}
```

Response (200):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "id": "uuid-here",
    "username": "john_doe",
    "createdAt": "2026-06-21T10:30:00.000Z"
  }
}
```

### Task Endpoints

#### Create Task

**POST** `/api/v1/tasks`

Request:
```json
{
  "userId": "user-uuid",
  "title": "Complete project documentation",
  "description": "Write comprehensive README"
}
```

#### Get User Tasks (with Pagination)

**GET** `/api/v1/tasks?userId=user-uuid&page=1&limit=10`

Query Parameters:
- `userId` (required): User ID
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)

#### Update Task

**PUT** `/api/v1/tasks/:id`

Request:
```json
{
  "userId": "user-uuid",
  "title": "Updated title",
  "description": "Updated description",
  "completed": true
}
```

#### Delete Task

**DELETE** `/api/v1/tasks/:id?userId=user-uuid`

### Error Responses

All errors follow a consistent format:

```json
{
  "success": false,
  "message": "Error description here"
}
```

Status Codes: 200 (Success), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 429 (Rate Limited), 500 (Server Error)

## Docker Deployment

### Build and Run with Docker Compose

```bash
docker-compose up -d
```

Services:
- **Backend** on http://localhost:3000
- **Frontend** on http://localhost:8080

### Individual Container Commands

```bash
# Build backend image
docker build -t task-manager-backend ./backend

# Run backend container
docker run -p 3000:3000 task-manager-backend

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```