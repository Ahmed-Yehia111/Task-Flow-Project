# TaskFlow - Task Management SaaS Platform

A production-ready, full-stack Task Management SaaS application built with modern web technologies. TaskFlow enables teams to collaborate efficiently with role-based access control, advanced task filtering, and comprehensive analytics.

## Features

### 🎯 Core Features
- **Task Management**: Create, update, and track tasks with full lifecycle management
- **Project Management**: Organize tasks into projects (Manager only)
- **Role-Based Access**: Two distinct roles - Manager and Employee with different permissions
- **Authentication**: Secure JWT-based authentication with Google OAuth support
- **Advanced Filtering**: Filter tasks by status, priority, project, assignee, and more
- **Analytics Dashboard**: Real-time performance metrics and insights
- **Comments & Collaboration**: Add comments to tasks for team collaboration

### 👥 Role-Based Features

**Managers Can:**
- Create and manage projects
- Assign tasks to employees
- Monitor team performance
- Access comprehensive analytics dashboard
- Reassign overdue tasks
- View all tasks across projects
- Create private tasks

**Employees Can:**
- View assigned tasks
- Update task status
- Create private tasks
- View personal analytics
- Add comments to tasks
- Cannot reassign or reassign tasks to others

## Tech Stack

### Frontend
- **React.js** 18.x - UI library
- **React Router** 6.x - Client-side routing
- **TailwindCSS** - Utility-first CSS framework
- **Recharts** - Data visualization
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **React Icons** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

## Project Structure

```
TaskFlow/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── services/      # API services
│   │   ├── context/       # React context
│   │   ├── hooks/         # Custom hooks
│   │   ├── utils/         # Utility functions
│   │   ├── App.jsx        # Main app component
│   │   └── index.css      # Global styles
│   ├── public/            # Static files
│   ├── package.json       # Dependencies
│   └── .env.example       # Environment variables template
│
└── server/                # Backend Node.js application
    ├── src/
    │   ├── models/        # MongoDB models
    │   ├── controllers/   # Route controllers
    │   ├── routes/        # API routes
    │   ├── middleware/    # Express middleware
    │   ├── services/      # Business logic
    │   ├── utils/         # Utility functions
    │   └── config/        # Configuration files
    ├── server.js          # Entry point
    ├── package.json       # Dependencies
    └── .env.example       # Environment variables template
```

## Getting Started

### Prerequisites
- Node.js 14.x or higher
- MongoDB 4.x or higher
- npm or yarn

### Backend Setup

1. **Install Dependencies**
   ```bash
   cd server
   npm install
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your configuration:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/taskflow
   JWT_SECRET=your-super-secret-jwt-key
   GOOGLE_CLIENT_ID=your-google-client-id
   GOOGLE_CLIENT_SECRET=your-google-client-secret
   CLIENT_URL=http://localhost:3000
   NODE_ENV=development
   ```

3. **Start MongoDB**
   ```bash
   # macOS with Homebrew
   brew services start mongodb-community
   
   # or run MongoDB in Docker
   docker run -d -p 27017:27017 --name mongodb mongo
   ```

4. **Start the Server**
   ```bash
   npm run dev
   ```
   
   The server will run at `http://localhost:5000`

### Frontend Setup

1. **Install Dependencies**
   ```bash
   cd client
   npm install
   ```

2. **Configure Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env`:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
   ```

3. **Start the Development Server**
   ```bash
   npm start
   ```
   
   The application will open at `http://localhost:3000`

## API Documentation

### Authentication Endpoints

```
POST /api/auth/register
- Register a new user
- Body: { name, email, password, role }

POST /api/auth/login
- Login user
- Body: { email, password }

POST /api/auth/google
- Google OAuth login
- Body: { email, name, googleId, avatar }

GET /api/auth/me
- Get current user (Protected)

PUT /api/auth/update
- Update user profile (Protected)
- Body: { name, avatar, department }
```

### Task Endpoints

```
GET /api/tasks
- Get all tasks with filtering and pagination
- Query: { status, priority, project, assignedTo, search, page, limit, sortBy }

GET /api/tasks/:id
- Get single task details (Protected)

POST /api/tasks
- Create new task (Protected)
- Body: { title, description, priority, deadline, project, assignedTo, isPrivate }

PUT /api/tasks/:id
- Update task (Protected)
- Body: { title, description, status, priority, deadline }

DELETE /api/tasks/:id
- Delete task (Protected)

POST /api/tasks/:id/comments
- Add comment to task (Protected)
- Body: { text }
```

### Project Endpoints

```
GET /api/projects
- Get all projects (Protected)
- Query: { page, limit, search }

GET /api/projects/:id
- Get project details (Protected)

POST /api/projects
- Create project (Manager only)
- Body: { name, description, members, priority }

PUT /api/projects/:id
- Update project (Manager only)
- Body: { name, description, members, priority, status }

DELETE /api/projects/:id
- Delete project (Manager only)
```

### Analytics Endpoints

```
GET /api/analytics/personal
- Get personal analytics (Protected)

GET /api/analytics/manager
- Get manager analytics (Manager only)

GET /api/analytics/users
- Get all users (Manager only)
- Query: { page, limit, role, search }
```

## Database Models

### User Model
```javascript
{
  name: String (required),
  email: String (required, unique),
  password: String (hashed),
  role: String (manager | employee),
  googleId: String (unique, sparse),
  avatar: String,
  department: String,
  isActive: Boolean (default: true),
  timestamps: true
}
```

### Task Model
```javascript
{
  title: String (required),
  description: String,
  status: String (todo | in_progress | blocked | done),
  priority: String (low | medium | high),
  deadline: Date,
  overdue: Boolean,
  assignedTo: ObjectId (ref: User),
  createdBy: ObjectId (ref: User, required),
  project: ObjectId (ref: Project),
  isPrivate: Boolean,
  attachments: Array,
  comments: Array,
  tags: Array,
  completedAt: Date,
  timestamps: true
}
```

### Project Model
```javascript
{
  name: String (required),
  description: String,
  createdBy: ObjectId (ref: User, required),
  members: Array (ObjectId ref: User),
  status: String (active | archived | completed),
  color: String,
  icon: String,
  priority: String (low | medium | high),
  timestamps: true
}
```

## Key Features Implementation

### 1. Role-Based Access Control (RBAC)
- Protected routes middleware checks user role
- API endpoints enforce role-based permissions
- Frontend hides UI elements based on user role

### 2. Task Filtering System
```javascript
// Supports multiple filter combinations
GET /api/tasks?status=done&priority=high&sortBy=deadline
GET /api/tasks?search=urgent&assignedTo=user_id
GET /api/tasks?overdue=true
GET /api/tasks?project=project_id&startDate=2024-01-01&endDate=2024-12-31
```

### 3. Analytics Dashboard
- Personal analytics for employees
- Comprehensive team analytics for managers
- Real-time performance metrics
- Task completion trends

### 4. Authentication
- JWT tokens stored in localStorage
- Automatic token refresh on API calls
- Protected routes require authentication
- Secure password hashing with bcryptjs

### 5. Real-time Notifications
- Toast notifications for all actions
- Error and success messages
- Loading states for async operations

## Development Guidelines

### Code Style
- Use ES6+ syntax
- Follow functional components with hooks in React
- Use meaningful variable and function names
- Add comments for complex logic

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "Add your feature description"

# Push to repository
git push origin feature/your-feature-name
```

### Testing (Future Enhancement)
```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

## Deployment

### Backend Deployment (Heroku)
```bash
# Create Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set MONGODB_URI=your_mongodb_url
heroku config:set JWT_SECRET=your_secret

# Deploy
git push heroku main
```

### Frontend Deployment (Vercel)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

## Performance Optimization

### Backend
- Database indexing on frequently queried fields
- Pagination to limit response size
- Lean queries to reduce data transfer
- Caching strategies for analytics

### Frontend
- Code splitting with React Router
- Image optimization with lazy loading
- Memoization for expensive components
- Efficient state management

## Security Measures

1. **Authentication**: JWT tokens with expiration
2. **Authorization**: Role-based middleware
3. **Password Security**: bcryptjs hashing
4. **CORS**: Configured for specific origins
5. **Input Validation**: Server-side validation
6. **SQL Injection**: Protected by Mongoose schema
7. **Environment Variables**: Sensitive data in .env

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
mongosh

# If using Docker
docker ps | grep mongodb
```

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Use different port
PORT=5001 npm run dev
```

### CORS Errors
- Ensure `CLIENT_URL` in `.env` matches your frontend URL
- Check `Access-Control-Allow-Origin` header

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Future Enhancements

- [ ] Real-time notifications with WebSockets
- [ ] File upload and attachment management
- [ ] Email notifications for task updates
- [ ] Task templates and automation
- [ ] Team collaboration features
- [ ] Mobile app development
- [ ] Advanced reporting and exports
- [ ] Integration with third-party tools

## License

MIT License - see LICENSE file for details

## Support

For support, email support@taskflow.com or open an issue on GitHub.

---

Built with ❤️ by the TaskFlow Team
