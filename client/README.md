# TaskFlow Frontend

Modern React-based frontend for the TaskFlow Task Management SaaS platform.

## Quick Start

### Prerequisites
- Node.js 14+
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
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
```

4. Start development server:
```bash
npm start
```

App opens at: `http://localhost:3000`

## Project Structure

```
src/
├── pages/                 # Page components
│   ├── LoginPage.jsx     # Login page
│   ├── SignupPage.jsx    # Registration page
│   ├── DashboardPage.jsx # Main dashboard
│   ├── TasksPage.jsx     # Tasks list
│   ├── ProjectsPage.jsx  # Projects list
│   ├── AnalyticsPage.jsx # Analytics dashboard
│   ├── SettingsPage.jsx  # User settings
│   └── ProtectedRoute.jsx # Route protection
├── components/
│   └── common/           # Reusable components
│       ├── Header.jsx    # Top navigation
│       ├── Sidebar.jsx   # Side navigation
│       ├── Button.jsx    # Button component
│       ├── Input.jsx     # Input field
│       ├── Select.jsx    # Dropdown select
│       ├── Card.jsx      # Card container
│       ├── TaskCard.jsx  # Task display card
│       └── Modal.jsx     # Modal dialog
├── services/
│   └── api.js           # Axios API client
├── context/
│   └── AuthContext.js   # Authentication context
├── hooks/
│   └── useAuth.js       # Auth hook
├── utils/
│   └── helpers.js       # Utility functions
├── App.jsx              # Main app component
├── index.js             # Entry point
└── index.css            # Global styles
```

## Available Scripts

```bash
# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test

# Eject configuration (not reversible)
npm run eject
```

## Key Features

### 1. Authentication
- Email/password login
- User registration
- Google OAuth support
- JWT token management
- Protected routes

### 2. Task Management
- Create, read, update, delete tasks
- Task filtering by status, priority, project
- Task assignment (Manager)
- Status tracking (employee update only)
- Comments on tasks
- Deadline tracking

### 3. Project Management
- Create projects (Manager)
- Add team members to projects
- Project filtering
- Project deletion (Manager)

### 4. Analytics
- Personal task analytics
- Team performance metrics (Manager)
- Completion percentage
- Charts and visualizations
- Employee performance tracking

### 5. User Interface
- Responsive design (mobile, tablet, desktop)
- Dark sidebar navigation
- Clean card-based layouts
- Real-time toast notifications
- Loading states

## Component Structure

### Common Components

**Button**
```jsx
<Button variant="primary|secondary|danger|ghost" size="sm|md|lg" isLoading={false}>
  Click me
</Button>
```

**Input**
```jsx
<Input
  label="Email"
  type="email"
  name="email"
  value={value}
  onChange={handleChange}
  error={errorMessage}
  required
/>
```

**Select**
```jsx
<Select
  label="Status"
  name="status"
  value={value}
  onChange={handleChange}
  options={[
    { value: "todo", label: "To Do" },
    { value: "done", label: "Done" }
  ]}
/>
```

**Card**
```jsx
<Card className="custom-class">
  Card content here
</Card>
```

**Modal**
```jsx
<Modal
  isOpen={showModal}
  onClose={() => setShowModal(false)}
  title="Modal Title"
  size="md|lg|xl"
>
  Modal content
</Modal>
```

## Styling

### TailwindCSS
- Utility-first CSS framework
- Configured with custom color palette
- Custom spacing and sizing system
- Responsive breakpoints: sm, md, lg

### Color System
```
Primary: #3B82F6 (Blue)
Secondary: #A855F7 (Purple)
Success: #10B981 (Green)
Warning: #F59E0B (Amber)
Error: #EF4444 (Red)
Neutral: Gray scale
```

### Custom Theme Configuration
Defined in `tailwind.config.js`:
- Extended color palette
- Custom typography
- Shadow definitions
- Border radius variants

## State Management

### Context API
- `AuthContext`: User authentication state
- Manages user data, token, login/logout

### Local State
- Component-level state with `useState`
- Form state management
- UI state (modals, sidebars)

### Future: Redux
- Can be integrated for complex state

## API Integration

### Axios Setup
- Automatic token injection in headers
- Centralized base URL configuration
- Request/response interceptors
- Automatic logout on 401

### Service Functions
```javascript
// Auth
authService.register(name, email, password, role)
authService.login(email, password)
authService.googleLogin(email, name, googleId, avatar)

// Tasks
taskService.getTasks(params)
taskService.getTask(id)
taskService.createTask(data)
taskService.updateTask(id, data)

// Projects
projectService.getProjects(params)
projectService.createProject(data)

// Analytics
analyticsService.getPersonalAnalytics()
analyticsService.getManagerAnalytics()
```

## Utility Functions

### Formatting
```javascript
formatDate(date) // Returns "Jan 15, 2024"
formatDateTime(date) // Returns "Jan 15, 2024 10:30 AM"
```

### Task Utilities
```javascript
getStatusColor(status) // Returns CSS classes
getPriorityColor(priority) // Returns CSS classes
getStatusLabel(status) // Returns friendly label
isOverdue(deadline) // Returns boolean
getRemainingDays(deadline) // Returns number of days
```

## Authentication Flow

1. User visits `/login` or `/signup`
2. Credentials submitted to backend
3. JWT token received and stored in localStorage
4. User redirected to `/dashboard`
5. Protected routes check token validity
6. Token sent with every API request
7. Invalid token triggers auto-logout

## Responsive Design

### Breakpoints
- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Mobile Features
- Collapsible sidebar
- Touch-friendly buttons
- Optimized layouts
- Stack components vertically

## Performance Optimization

### Code Splitting
- Pages loaded via React Router
- Dynamic imports for components

### Memoization
- React.memo for functional components
- useMemo for expensive calculations
- useCallback for event handlers

### Lazy Loading
- Images lazy load
- Modals render only when open
- Charts render on demand

## Accessibility

- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation
- Color contrast compliance
- Focus management

## Error Handling

- Toast notifications for all errors
- User-friendly error messages
- Fallback UI for loading states
- Validation error display

## Environment Variables

```env
# API Configuration
REACT_APP_API_URL=http://localhost:5000/api

# OAuth
REACT_APP_GOOGLE_CLIENT_ID=your-google-client-id
```

## Build & Deployment

### Production Build
```bash
npm run build
```

Creates optimized bundle in `build/` directory

### Deployment Options
- **Vercel**: `vercel deploy`
- **Netlify**: Connect GitHub repo
- **AWS S3 + CloudFront**: Static hosting
- **Docker**: Containerize for any platform

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

**CORS Error**
- Check `REACT_APP_API_URL` matches backend
- Verify backend CORS configuration

**Token Issues**
- Clear localStorage
- Check `Authorization` header format
- Verify token expiration

**Module Not Found**
- Run `npm install`
- Check import paths
- Restart development server

## Best Practices

1. **Component Naming**: PascalCase for components
2. **File Organization**: Group by feature
3. **Prop Drilling**: Use context for deeply nested data
4. **Error Boundaries**: Implement for error handling
5. **Constants**: Extract magic strings to constants
6. **Comments**: Add for complex logic
7. **Testing**: Write tests for critical features

## Future Enhancements

- [ ] Redux for state management
- [ ] WebSocket for real-time updates
- [ ] Offline support with service workers
- [ ] Advanced date range picker
- [ ] Bulk task operations
- [ ] Task templates
- [ ] Dark mode support
- [ ] Keyboard shortcuts
- [ ] Mobile app (React Native)

## Contributing

1. Create feature branch
2. Follow code style
3. Test your changes
4. Submit pull request

## License

MIT
