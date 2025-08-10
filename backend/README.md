# School Management System - Backend API

A comprehensive RESTful API for managing school operations including students, teachers, classes, attendance, grades, assignments, resources, and announcements.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: CRUD operations for users (admin, teacher, parent, student)
- **Student Management**: Complete student profiles and academic records
- **Teacher Management**: Teacher profiles and subject assignments
- **Class Management**: Class creation, assignment, and student enrollment
- **Attendance Tracking**: Daily attendance marking and reporting
- **Grade Management**: Assessment grading and performance tracking
- **Assignment Management**: Assignment creation, submission, and grading
- **Resource Management**: Educational resource upload and sharing
- **Announcement System**: School-wide and class-specific announcements
- **Security**: Input validation, error handling, and security headers

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Express-validator
- **Security**: Helmet, CORS
- **Logging**: Morgan
- **File Upload**: Multer

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd school-management-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create a `.env` file in the root directory:
   ```env
   # Server Configuration
   PORT=5000
   NODE_ENV=development

   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=school_management
   DB_PORT=3306

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

   # Frontend URL (for CORS)
   FRONTEND_URL=http://localhost:3000

   # File Upload Configuration
   MAX_FILE_SIZE=10485760
   UPLOAD_PATH=./uploads
   ```

4. **Database Setup**
   - Create a MySQL database named `school_management`
   - The application will automatically create tables on startup

5. **Start the server**
   ```bash
   # Development mode
   npm run dev

   # Production mode
   npm start
   ```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (Admin only)

### Students
- `GET /api/students` - Get all students (Admin, Teacher)
- `GET /api/students/:id` - Get student by ID
- `POST /api/students` - Create student (Admin only)
- `PUT /api/students/:id` - Update student (Admin, Teacher)
- `DELETE /api/students/:id` - Delete student (Admin only)

### Teachers
- `GET /api/teachers` - Get all teachers (Admin)
- `GET /api/teachers/:id` - Get teacher by ID
- `POST /api/teachers` - Create teacher (Admin only)
- `PUT /api/teachers/:id` - Update teacher (Admin, Teacher)
- `DELETE /api/teachers/:id` - Delete teacher (Admin only)

### Classes
- `GET /api/classes` - Get all classes
- `GET /api/classes/:id` - Get class by ID
- `POST /api/classes` - Create class (Admin only)
- `PUT /api/classes/:id` - Update class (Admin only)
- `DELETE /api/classes/:id` - Delete class (Admin only)

### Attendance
- `GET /api/attendance` - Get attendance records (Admin, Teacher)
- `GET /api/attendance/student/:studentId` - Get student attendance
- `POST /api/attendance` - Mark attendance (Admin, Teacher)
- `PUT /api/attendance/:id` - Update attendance (Admin, Teacher)
- `DELETE /api/attendance/:id` - Delete attendance (Admin only)

### Grades
- `GET /api/grades` - Get grades
- `GET /api/grades/student/:studentId` - Get student grades
- `POST /api/grades` - Create grade (Admin, Teacher)
- `PUT /api/grades/:id` - Update grade (Admin, Teacher)
- `DELETE /api/grades/:id` - Delete grade (Admin only)

### Assignments
- `GET /api/assignments` - Get assignments
- `GET /api/assignments/:id` - Get assignment by ID
- `POST /api/assignments` - Create assignment (Admin, Teacher)
- `PUT /api/assignments/:id` - Update assignment (Admin, Teacher)
- `DELETE /api/assignments/:id` - Delete assignment (Admin, Teacher)

### Resources
- `GET /api/resources` - Get resources
- `GET /api/resources/:id` - Get resource by ID
- `POST /api/resources` - Create resource (Admin, Teacher)
- `PUT /api/resources/:id` - Update resource (Admin, Teacher)
- `DELETE /api/resources/:id` - Delete resource (Admin, Teacher)

### Announcements
- `GET /api/announcements` - Get announcements
- `GET /api/announcements/:id` - Get announcement by ID
- `POST /api/announcements` - Create announcement (Admin, Teacher)
- `PUT /api/announcements/:id` - Update announcement (Admin, Teacher)
- `DELETE /api/announcements/:id` - Delete announcement (Admin, Teacher)

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## 👥 User Roles

- **Admin**: Full access to all features
- **Teacher**: Access to class management, attendance, grades, assignments, and resources
- **Parent**: Access to their children's information (grades, attendance, announcements)
- **Student**: Access to their own information (grades, attendance, assignments)

## 📊 Database Schema

The application automatically creates the following tables:
- `users` - User accounts and profiles
- `students` - Student information and academic details
- `teachers` - Teacher information and qualifications
- `classes` - Class information and assignments
- `subjects` - Subject information
- `attendance` - Daily attendance records
- `grades` - Academic grades and assessments
- `assignments` - Homework and project assignments
- `submissions` - Student assignment submissions
- `resources` - Educational resources and files
- `announcements` - School announcements
- `notifications` - User notifications

## 🛡️ Security Features

- JWT-based authentication
- Role-based access control
- Input validation and sanitization
- SQL injection prevention
- CORS configuration
- Security headers (Helmet)
- Error handling and logging

## 🚀 Development

### Running in Development Mode
```bash
npm run dev
```

### Running Tests
```bash
npm test
```

### Code Linting
```bash
npm run lint
```

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `DB_HOST` | Database host | localhost |
| `DB_USER` | Database user | root |
| `DB_PASSWORD` | Database password | - |
| `DB_NAME` | Database name | school_management |
| `DB_PORT` | Database port | 3306 |
| `JWT_SECRET` | JWT secret key | - |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:3000 |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please contact the development team or create an issue in the repository.



