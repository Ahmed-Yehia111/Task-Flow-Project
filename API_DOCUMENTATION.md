# TaskFlow API Documentation

## Base URL
```
Development: http://localhost:5000/api
Production: https://api.taskflow.com/api
```

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## Authentication Endpoints

### Register User
```
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "employee" // or "manager"
}

Response 201:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "employee"
  }
}
```

### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response 200:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "employee"
  }
}
```

### Google OAuth Login
```
POST /auth/google
Content-Type: application/json

{
  "email": "john@example.com",
  "name": "John Doe",
  "googleId": "103829329....",
  "avatar": "https://example.com/avatar.jpg"
}

Response 200:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { ... }
}
```

### Get Current User
```
GET /auth/me
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "user": { ... }
}
```

### Update Profile
```
PUT /auth/update
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Jane Doe",
  "avatar": "https://...",
  "department": "Marketing"
}

Response 200:
{
  "success": true,
  "user": { ... }
}
```

---

## Task Endpoints

### List Tasks
```
GET /tasks?page=1&limit=20&status=todo&priority=high&sortBy=deadline
Authorization: Bearer <token>

Query Parameters:
- page: 1 (default)
- limit: 20 (default)
- status: todo|in_progress|blocked|done
- priority: low|medium|high
- project: project_id
- assignedTo: user_id
- search: keyword
- sortBy: createdAt|deadline|priority|status
- startDate: YYYY-MM-DD
- endDate: YYYY-MM-DD
- overdue: true|false

Response 200:
{
  "success": true,
  "count": 15,
  "total": 150,
  "page": 1,
  "pages": 8,
  "tasks": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "title": "Fix login bug",
      "description": "...",
      "status": "in_progress",
      "priority": "high",
      "deadline": "2024-02-15T00:00:00.000Z",
      "overdue": false,
      "assignedTo": {
        "_id": "507f1f77bcf86cd799439012",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "createdBy": { ... },
      "project": { ... },
      "isPrivate": false,
      "tags": ["bug", "urgent"],
      "createdAt": "2024-01-15T10:00:00.000Z",
      "updatedAt": "2024-01-16T10:00:00.000Z"
    }
  ]
}
```

### Get Single Task
```
GET /tasks/:id
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "task": { ... }
}
```

### Create Task
```
POST /tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Fix login bug",
  "description": "Users cannot login with Google OAuth",
  "priority": "high",
  "deadline": "2024-02-15",
  "project": "507f1f77bcf86cd799439011",
  "assignedTo": "507f1f77bcf86cd799439012",
  "isPrivate": false
}

Response 201:
{
  "success": true,
  "task": { ... }
}
```

### Update Task
```
PUT /tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Fix login bug - Updated",
  "status": "done",
  "priority": "medium"
}

Response 200:
{
  "success": true,
  "task": { ... }
}
```

### Delete Task
```
DELETE /tasks/:id
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "message": "Task deleted successfully"
}
```

### Add Comment
```
POST /tasks/:id/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "text": "I've started working on this task"
}

Response 201:
{
  "success": true,
  "task": {
    ...,
    "comments": [
      {
        "_id": "507f1f77bcf86cd799439020",
        "user": {
          "_id": "507f1f77bcf86cd799439012",
          "name": "John Doe",
          "email": "john@example.com"
        },
        "text": "I've started working on this task",
        "createdAt": "2024-01-16T14:30:00.000Z"
      }
    ]
  }
}
```

---

## Project Endpoints

### List Projects
```
GET /projects?page=1&limit=20&search=marketing
Authorization: Bearer <token>

Query Parameters:
- page: 1 (default)
- limit: 20 (default)
- search: keyword

Response 200:
{
  "success": true,
  "count": 5,
  "total": 5,
  "page": 1,
  "pages": 1,
  "projects": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Website Redesign",
      "description": "Complete website redesign project",
      "createdBy": { ... },
      "members": [ ... ],
      "status": "active",
      "color": "#3B82F6",
      "priority": "high",
      "createdAt": "2024-01-10T10:00:00.000Z",
      "updatedAt": "2024-01-15T10:00:00.000Z"
    }
  ]
}
```

### Get Single Project
```
GET /projects/:id
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "project": { ... },
  "tasks": [ ... ]
}
```

### Create Project (Manager Only)
```
POST /projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Mobile App Development",
  "description": "Build new mobile app",
  "members": ["507f1f77bcf86cd799439012"],
  "priority": "high"
}

Response 201:
{
  "success": true,
  "project": { ... }
}
```

### Update Project (Manager Only)
```
PUT /projects/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Mobile App Development - Updated",
  "status": "completed"
}

Response 200:
{
  "success": true,
  "project": { ... }
}
```

### Delete Project (Manager Only)
```
DELETE /projects/:id
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "message": "Project deleted successfully"
}
```

---

## Analytics Endpoints

### Personal Analytics
```
GET /analytics/personal
Authorization: Bearer <token>

Response 200:
{
  "success": true,
  "analytics": {
    "totalTasks": 25,
    "completedTasks": 18,
    "overdueTasks": 2,
    "inProgressTasks": 5,
    "completionPercentage": "72.00"
  }
}
```

### Manager Analytics
```
GET /analytics/manager
Authorization: Bearer <token>
(Manager role required)

Response 200:
{
  "success": true,
  "analytics": {
    "totalTasks": 150,
    "completedTasks": 98,
    "overdueTasks": 12,
    "totalProjects": 8,
    "completionPercentage": "65.33",
    "employeeAnalytics": [
      {
        "employee": "John Doe",
        "totalTasks": 25,
        "completedTasks": 18,
        "completionPercentage": "72.00",
        "overdueTasks": 2
      }
    ]
  }
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "error": "Please provide a task title"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Not authorized to access this route"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "User role 'employee' is not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Task not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Server Error"
}
```

---

## Status Codes

- `200 OK` - Successful GET, PUT, DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Invalid request
- `401 Unauthorized` - Missing or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Rate Limiting

- No official rate limiting in development
- Production: 1000 requests per hour per IP

---

## Testing with cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "employee"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'

# Get tasks with token
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <token>"

# Create task
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "New Task",
    "priority": "high"
  }'
```
