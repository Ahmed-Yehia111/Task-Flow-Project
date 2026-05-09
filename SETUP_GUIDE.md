# TaskFlow - Complete Setup Guide

This guide provides step-by-step instructions to set up TaskFlow for development and production.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Database Setup](#database-setup)
4. [Configuration](#configuration)
5. [Running the Application](#running-the-application)
6. [Docker Setup](#docker-setup)
7. [Production Deployment](#production-deployment)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Required Software
- **Node.js**: 14.x or higher [Download](https://nodejs.org/)
- **npm**: 6.x or higher (comes with Node.js)
- **MongoDB**: 4.x or higher [Download](https://www.mongodb.com/try/download/community)
- **Git**: Latest version [Download](https://git-scm.com/)

### Recommended Tools
- **Visual Studio Code**: Code editor [Download](https://code.visualstudio.com/)
- **Postman**: API testing [Download](https://www.postman.com/downloads/)
- **MongoDB Compass**: MongoDB GUI [Download](https://www.mongodb.com/products/tools/compass)

### Verify Installation
```bash
node --version    # Should be v14.x or higher
npm --version     # Should be 6.x or higher
mongod --version  # Should be 4.x or higher
git --version     # Should show version info
```

## Local Development Setup

### Step 1: Clone the Repository
```bash
# Clone the repository
git clone <repository-url> TaskFlow
cd TaskFlow
```

### Step 2: Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration (see Configuration section)
nano .env  # or use your preferred editor
```

### Step 3: Frontend Setup

```bash
# Navigate to client directory (from project root)
cd client

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### Step 4: Start MongoDB

**Option 1: Local Installation**
```bash
# macOS with Homebrew
brew services start mongodb-community

# Windows
net start MongoDB

# Linux
sudo systemctl start mongod
```

**Option 2: Docker**
```bash
# Pull and run MongoDB container
docker run -d -p 27017:27017 --name taskflow-mongodb mongo:4.4

# Stop MongoDB
docker stop taskflow-mongodb

# Start MongoDB
docker start taskflow-mongodb
```

**Option 3: MongoDB Atlas (Cloud)**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create a cluster
4. Get connection string
5. Use connection string in `.env` file

### Step 5: Run the Application

**Terminal 1: Backend**
```bash
cd server
npm run dev
# Backend runs at http://localhost:5000
```

**Terminal 2: Frontend**
```bash
cd client
npm start
# Frontend runs at http://localhost:3000
```

## Database Setup

### MongoDB Local Setup

**macOS:**
```bash
# Install with Homebrew
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB
brew services start mongodb-community

# Stop MongoDB
brew services stop mongodb-community

# Verify connection
mongosh
```

**Windows:**
1. Download MongoDB installer
2. Run installer
3. Follow installation wizard
4. MongoDB runs as Windows Service

**Linux (Ubuntu/Debian):**
```bash
# Import MongoDB key
curl -fsSL https://www.mongodb.org/static/pgp/server-4.4.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/4.4 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-4.4.list

# Install MongoDB
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
```

### Create Database & Collections

```bash
# Connect to MongoDB
mongosh

# Switch to taskflow database
use taskflow

# Create collections with indexes
db.createCollection("users")
db.users.createIndex({ email: 1 })
db.users.createIndex({ role: 1 })

db.createCollection("tasks")
db.tasks.createIndex({ assignedTo: 1 })
db.tasks.createIndex({ status: 1 })
db.tasks.createIndex({ priority: 1 })
db.tasks.createIndex({ deadline: 1 })

db.createCollection("projects")
db.projects.createIndex({ createdBy: 1 })

# Verify collections
show collections
```

## Configuration

### Backend Configuration (.env)

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/taskflow

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-min-32-characters

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret

# CORS Configuration
CLIENT_URL=http://localhost:3000
```

### Frontend Configuration (.env)

```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# Google OAuth Configuration
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### Generate Secure JWT Secret

```bash
# macOS/Linux
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Windows PowerShell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Running the Application

### Development Mode

**Using Terminal Tabs:**
```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm start
```

**Using npm-concurrently (from project root):**
```bash
# Install concurrently (one time)
npm install --save-dev concurrently

# Add scripts to root package.json
# Then run both servers simultaneously
npm run dev:all
```

### Accessing the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Documentation**: Use Postman with provided collection

### Test the Setup

1. Open http://localhost:3000 in browser
2. Click "Sign Up"
3. Create test account
4. Login with credentials
5. Test creating a task
6. Verify backend logs show activity

## Docker Setup

### Docker Installation

[Download Docker Desktop](https://www.docker.com/products/docker-desktop)

### Build Docker Images

```bash
# Build backend image
cd server
docker build -t taskflow-server .

# Build frontend image
cd client
docker build -t taskflow-client .
```

### Run with Docker Compose

Create `docker-compose.yml` in project root:

```yaml
version: '3.8'

services:
  mongodb:
    image: mongo:4.4
    ports:
      - "27017:27017"
    volumes:
      - mongodb_data:/data/db
    environment:
      MONGO_INITDB_DATABASE: taskflow

  server:
    build: ./server
    ports:
      - "5000:5000"
    environment:
      - PORT=5000
      - MONGODB_URI=mongodb://mongodb:27017/taskflow
      - JWT_SECRET=your-secret-key
      - CLIENT_URL=http://localhost:3000
    depends_on:
      - mongodb

  client:
    build: ./client
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:5000/api
    depends_on:
      - server

volumes:
  mongodb_data:
```

Run with Docker Compose:
```bash
docker-compose up --build
```

## Production Deployment

### Heroku Deployment (Backend)

```bash
# Install Heroku CLI
brew install heroku/brew/heroku  # macOS
# or download from heroku.com/download

# Login to Heroku
heroku login

# Create app
heroku create taskflow-server

# Set environment variables
heroku config:set MONGODB_URI=your_mongodb_url
heroku config:set JWT_SECRET=your_secret_key
heroku config:set CLIENT_URL=https://taskflow.vercel.app

# Deploy
git push heroku main
```

### Vercel Deployment (Frontend)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
# REACT_APP_API_URL=https://taskflow-server.herokuapp.com/api
```

### AWS Deployment

**Backend on EC2:**
1. Launch EC2 instance
2. Install Node.js and MongoDB
3. Clone repository
4. Install dependencies
5. Start with PM2

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name taskflow

# Enable auto-restart
pm2 startup
pm2 save
```

**Frontend on S3 + CloudFront:**
1. Build frontend: `npm run build`
2. Upload `build/` folder to S3
3. Create CloudFront distribution
4. Point domain to CloudFront

### Configuration for Production

**Backend .env (Production):**
```env
PORT=5000
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_production_secret_key
GOOGLE_CLIENT_ID=your_production_google_id
GOOGLE_CLIENT_SECRET=your_production_google_secret
CLIENT_URL=https://yourfrontend.com
```

**Frontend .env (Production):**
```env
REACT_APP_API_URL=https://yourbackend.com/api
REACT_APP_GOOGLE_CLIENT_ID=your_production_google_id
```

## Troubleshooting

### MongoDB Connection Refused
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB
brew services start mongodb-community

# Check connection
mongosh
```

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>

# Or use different port
PORT=5001 npm run dev
```

### CORS Errors
- Verify `CLIENT_URL` in backend `.env`
- Check both URLs match exactly
- Clear browser cache and cookies

### JWT Token Errors
- Ensure `JWT_SECRET` is consistent
- Check token hasn't expired
- Verify Authorization header format: `Bearer <token>`

### Node Modules Issues
```bash
# Remove and reinstall node_modules
rm -rf node_modules package-lock.json
npm install
```

### API Connection Issues
- Verify backend is running: `curl http://localhost:5000/api/health`
- Check `REACT_APP_API_URL` is correct
- Check network tab in browser dev tools

## Next Steps

1. Create test admin and employee accounts
2. Explore the application features
3. Review API documentation
4. Check database structure
5. Configure email notifications (optional)
6. Set up error tracking (Sentry)
7. Configure CI/CD pipeline

## Support

- Check [Backend README](./server/README.md)
- Check [Frontend README](./client/README.md)
- Review [Main README](./README.md)
- Open an issue on GitHub

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Configure CORS for production domain
- [ ] Enable MongoDB authentication
- [ ] Setup SSL/TLS certificates
- [ ] Configure rate limiting
- [ ] Setup firewall rules
- [ ] Enable HTTPS
- [ ] Hide sensitive errors in production
- [ ] Setup monitoring and alerting
- [ ] Regular security updates

---

**Happy Coding! 🚀**
