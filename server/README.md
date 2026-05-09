# TaskFlow Backend

Production-ready Node.js/Express backend for the TaskFlow Task Management SaaS platform.

## Quick Start

### Prerequisites
- Node.js 14+
- MongoDB 4+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Configure your `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/taskflow
JWT_SECRET=your-super-secret-key-change-in-production
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

4. Start the server:
```bash
npm run dev
```

Server runs at: `http://localhost:5000`

## Project Structure

```
src/
├── models/           # MongoDB Mongoose models
│   ├── User.js       # User schema and authentication
│   ├── Task.js       # Task schema with lifecycle management
│   └── Project.js    # Project schema
├── controllers/      # Request handlers
│   ├── authController.js      # Authentication logic
│   ├── taskController.js      # Task CRUD operations
│   ├── projectController.js   # Project management
│   └── analyticsController.js # Analytics data
├── routes/          # API routes
│   ├── authRoutes.js
│   ├── taskRoutes.js
│   ├── projectRoutes.js
│   └── analyticsRoutes.js
├── middleware/      # Express middleware
│   ├── auth.js      # JWT authentication & role authorization
│   └── errorHandler.js
├── services/        # Business logic
│   └── analyticsService.js
├── utils/           # Utility functions
│   ├── jwt.js       # JWT token generation/verification
│   └── filters.js   # Query filter builders
└── config/          # Configuration
    └── database.js  # MongoDB connection
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/google` - Google OAuth
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update` - Update profile

### Tasks
- `GET /api/tasks` - List tasks (with filters)
- `GET /api/tasks/:id` - Get task details
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/comments` - Add comment

### Projects
- `GET /api/projects` - List projects
- `GET /api/projects/:id` - Get project
- `POST /api/projects` - Create project (Manager)
- `PUT /api/projects/:id` - Update project (Manager)
- `DELETE /api/projects/:id` - Delete project (Manager)

### Analytics
- `GET /api/analytics/personal` - Personal analytics
- `GET /api/analytics/manager` - Manager analytics
- `GET /api/analytics/users` - List users (Manager)

## Available Scripts

```bash
# Start development server with nodemon
npm run dev

# Start production server
npm start

# Run database seed
npm run seed
```

## Database Design

### Indexes
All models have optimized indexes for common queries:

**User**: email, role
**Task**: assignedTo, status, priority, deadline, project, createdBy, overdue
**Project**: createdBy, status, members

## Authentication

### JWT Flow
1. User logs in with email/password
2. Server validates credentials
3. JWT token generated with user ID
4. Token stored in localStorage (frontend)
5. Token sent in Authorization header for protected routes

### Password Security
- Passwords hashed with bcryptjs (10 salt rounds)
- Passwords never stored in plain text
- Password field excluded from queries by default

## Error Handling

Centralized error handler processes:
- Mongoose validation errors
- Duplicate key errors
- JWT errors
- Custom application errors

All responses follow format:
```json
{
  "success": false,
  "error": "Error message"
}
```

## Performance Features

1. **Database Indexing**: Critical fields indexed for fast queries
2. **Pagination**: All list endpoints support limit/page
3. **Lean Queries**: Exclude unnecessary fields in list operations
4. **Query Optimization**: Filter builders prevent N+1 issues

## Security Features

1. **JWT Authentication**: Secure token-based auth
2. **Role-Based Authorization**: Middleware checks user roles
3. **Password Hashing**: bcryptjs with salt rounds
4. **Input Validation**: Joi schema validation
5. **CORS Configuration**: Restricted to specific origins
6. **Environment Variables**: Sensitive data in .env

## Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/taskflow

# Authentication
JWT_SECRET=your-secret-key
GOOGLE_CLIENT_ID=google-client-id
GOOGLE_CLIENT_SECRET=google-client-secret

# CORS
CLIENT_URL=http://localhost:3000
```

## Deployment Checklist

- [ ] Set production-grade MongoDB URI
- [ ] Change JWT_SECRET to secure random string
- [ ] Set NODE_ENV=production
- [ ] Configure CORS for production domain
- [ ] Enable MongoDB authentication
- [ ] Setup SSL certificates
- [ ] Configure rate limiting
- [ ] Setup logging service
- [ ] Configure email notifications
- [ ] Setup error tracking (Sentry)

## Troubleshooting

**MongoDB Connection Error**
```bash
# Check MongoDB is running
mongosh

# Start MongoDB
mongod
```

**Port Already in Use**
```bash
# Use different port
PORT=5001 npm run dev
```

**JWT Verification Failed**
- Ensure JWT_SECRET matches between sessions
- Check token hasn't expired
- Verify Authorization header format

## Future Improvements

- [ ] WebSocket for real-time updates
- [ ] Email notifications
- [ ] Advanced caching with Redis
- [ ] Rate limiting
- [ ] Request logging
- [ ] API versioning
- [ ] Batch operations
- [ ] Webhook support

## Contributing

1. Create feature branch
2. Follow code style guidelines
3. Write tests for new features
4. Submit pull request

## License

MIT
