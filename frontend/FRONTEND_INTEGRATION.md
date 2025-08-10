# Frontend-Backend Integration Guide

This document outlines how the frontend has been integrated with the backend API.

## 🚀 Integration Overview

The frontend has been successfully integrated with the backend using a custom authentication system and API client layer.

## 📁 Key Files Created/Modified

### 1. API Service Layer (`lib/api.ts`)
- **Purpose**: Centralized API client for all backend communication
- **Features**:
  - TypeScript interfaces for all data models
  - JWT token management
  - Error handling and response formatting
  - All CRUD operations for users, students, teachers, classes, etc.

### 2. Authentication Hook (`hooks/useAuth.ts`)
- **Purpose**: Custom React hook for authentication state management
- **Features**:
  - JWT token storage and retrieval
  - User session management
  - Login/logout functionality
  - Automatic token validation
  - Role-based redirects

### 3. Protected Route Component (`components/auth/protected-route.tsx`)
- **Purpose**: Route protection and role-based access control
- **Features**:
  - Authentication checks
  - Role-based access control
  - Automatic redirects
  - Loading states

### 4. Updated Providers (`components/providers.tsx`)
- **Purpose**: Wraps the app with authentication context
- **Features**:
  - Integrates AuthProvider with existing SessionProvider
  - Provides authentication context throughout the app

## 🔐 Authentication Flow

1. **Login Process**:
   - User enters credentials on login page
   - Frontend calls backend `/api/auth/login` endpoint
   - Backend validates credentials and returns JWT token
   - Frontend stores token in localStorage
   - User is redirected to appropriate dashboard based on role

2. **Token Management**:
   - Tokens are automatically included in API requests
   - Tokens are validated on app initialization
   - Invalid tokens are automatically cleared
   - Logout clears tokens and redirects to login

3. **Route Protection**:
   - All dashboard routes are protected
   - Users are redirected to login if not authenticated
   - Role-based access control prevents unauthorized access

## 🎯 API Integration

### Available Endpoints

The frontend can now communicate with all backend endpoints:

- **Authentication**: `/api/auth/*`
- **Users**: `/api/users/*`
- **Students**: `/api/students/*`
- **Teachers**: `/api/teachers/*`
- **Classes**: `/api/classes/*`
- **Attendance**: `/api/attendance/*`
- **Grades**: `/api/grades/*`
- **Assignments**: `/api/assignments/*`
- **Resources**: `/api/resources/*`
- **Announcements**: `/api/announcements/*`

### Usage Examples

```typescript
// Using the API client
import { apiClient } from '@/lib/api'

// Login
const response = await apiClient.login(email, password)
if (response.success) {
  // Handle successful login
}

// Get students (requires authentication)
const studentsResponse = await apiClient.getStudents()
if (studentsResponse.success) {
  const students = studentsResponse.data
}

// Create a new student
const newStudent = await apiClient.createStudent({
  userId: 1,
  studentId: "STU001",
  firstName: "John",
  lastName: "Doe",
  // ... other fields
})
```

## 🔧 Environment Configuration

Create a `.env.local` file in the frontend root with:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# NextAuth Configuration (if still using NextAuth for some features)
NEXTAUTH_SECRET=your-nextauth-secret-key
NEXTAUTH_URL=http://localhost:3000
```

## 🚀 Getting Started

1. **Start the Backend**:
   ```bash
   cd school-management-backend
   npm run dev
   ```

2. **Start the Frontend**:
   ```bash
   cd school-management
   npm run dev
   ```

3. **Access the Application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000/api

## 🔄 Data Flow

1. **User Authentication**:
   ```
   Frontend → Backend API → Database
   JWT Token ← Backend API ← Database
   ```

2. **Data Operations**:
   ```
   Frontend → API Client → Backend API → Database
   Response ← API Client ← Backend API ← Database
   ```

## 🛡️ Security Features

- **JWT Authentication**: Secure token-based authentication
- **Role-Based Access Control**: Different access levels for admin, teacher, parent, student
- **Protected Routes**: Automatic authentication checks
- **Token Validation**: Automatic token verification and refresh
- **Secure Storage**: Tokens stored in localStorage with proper cleanup

## 🔍 Testing the Integration

1. **Test Login**:
   - Navigate to http://localhost:3000/login
   - Use test credentials from the backend
   - Verify successful login and redirect

2. **Test Protected Routes**:
   - Try accessing dashboard without login
   - Verify automatic redirect to login page
   - Test role-based access control

3. **Test API Calls**:
   - Open browser developer tools
   - Check Network tab for API requests
   - Verify JWT tokens are included in requests

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Ensure backend CORS is configured for `http://localhost:3000`
   - Check `FRONTEND_URL` in backend `.env`

2. **Authentication Issues**:
   - Verify JWT secret is consistent between frontend and backend
   - Check token storage and retrieval
   - Ensure backend is running and accessible

3. **API Connection Issues**:
   - Verify `NEXT_PUBLIC_API_URL` is correct
   - Check backend server is running on port 5000
   - Test API endpoints directly (e.g., `http://localhost:5000/api/health`)

### Debug Mode

Enable debug logging by checking browser console for:
- API request/response logs
- Authentication state changes
- Error messages and stack traces

## 📈 Next Steps

1. **Data Integration**: Connect dashboard components to real API data
2. **Error Handling**: Implement comprehensive error handling and user feedback
3. **Loading States**: Add loading indicators for API calls
4. **Offline Support**: Implement offline capabilities and data caching
5. **Real-time Features**: Add WebSocket support for real-time updates

## 🤝 Contributing

When adding new features:
1. Update TypeScript interfaces in `lib/api.ts`
2. Add new API methods to the ApiClient class
3. Update authentication hooks if needed
4. Test integration thoroughly
5. Update this documentation

## 📞 Support

For integration issues:
1. Check the browser console for errors
2. Verify backend server is running
3. Test API endpoints directly
4. Review this documentation
5. Check the backend README for API details



