const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

// Import database functions
const { testConnection, initializeDatabase } = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const studentRoutes = require('./routes/students');
const teacherRoutes = require('./routes/teachers');
const classRoutes = require('./routes/classes');
const subjectRoutes = require('./routes/subjects');
const attendanceRoutes = require('./routes/attendance');
const gradeRoutes = require('./routes/grades');
const assignmentRoutes = require('./routes/assignments');
const resourceRoutes = require('./routes/resources');
const announcementRoutes = require('./routes/announcements');
const notificationRoutes = require('./routes/notifications');
const settingsRoutes = require('./routes/settings');
const registrationRoutes = require('./routes/registrations');
const analyticsRoutes = require('./routes/analytics');
const academicRoutes = require('./routes/academic');
const feeRoutes = require('./routes/fees');
const eventRoutes = require('./routes/events');
const holidayRoutes = require('./routes/holidays');
const profileRoutes = require('./routes/profile');
const submissionsRoutes = require('./routes/submissions');
const associationsRoutes = require('./routes/associations');

// Import middleware
const { errorHandler } = require('./middleware/errorHandler');
const { notFound } = require('./middleware/notFound');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "blob:"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      objectSrc: ["'none'"],
      upgradeInsecureRequests: []
    }
  }
})); // Security headers with image support
app.use(morgan('combined')); // Logging

// CORS with flexible dev origins
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:3000',
  'http://127.0.0.1:3000',
].filter(Boolean);
const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\\d+)?$/.test(origin);
    const isLan = /^http:\/\/192\.168\.\d+\.\d+(?::\d+)?$/.test(origin);
    if (allowedOrigins.includes(origin) || isLocalhost || isLan) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
};
app.use(cors(corsOptions));
// Express 5 uses path-to-regexp v6; '*' patterns are invalid. Use a regex to match all paths for preflight.
app.options(/.*/, cors(corsOptions));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Custom endpoint to serve profile images (replacing problematic static middleware)
app.get('/uploads/profiles/:filename', (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'uploads', 'profiles', filename);
  
  console.log(`🖼️ Image request received: ${filename}`);
  console.log(`🖼️ Full file path: ${filePath}`);
  console.log(`🖼️ File exists: ${fs.existsSync(filePath)}`);
  
  try {
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      console.log(`🖼️ Serving profile image: ${filename}, size: ${stats.size} bytes`);
      
      // Set proper content type
      if (filename.endsWith('.jpg') || filename.endsWith('.jpeg')) {
        res.setHeader('Content-Type', 'image/jpeg');
      } else if (filename.endsWith('.png')) {
        res.setHeader('Content-Type', 'image/png');
      } else if (filename.endsWith('.gif')) {
        res.setHeader('Content-Type', 'image/gif');
      }
      
      // Set CORS headers for image serving
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      
      // Set cache headers
      res.setHeader('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year
      res.setHeader('Content-Length', stats.size);
      
      // Read and send the file directly
      const fileBuffer = fs.readFileSync(filePath);
      res.send(fileBuffer);
      console.log(`✅ Image served successfully: ${filename}`);
    } else {
      console.log(`❌ Image not found: ${filename}`);
      res.status(404).json({ error: 'Profile image not found' });
    }
  } catch (error) {
    console.error('❌ Error serving profile image:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'High School Management System API',
      version: '1.0.0',
      description: 'A comprehensive API for managing high school operations including students, teachers, classes, attendance, grades, and more.',
      contact: {
        name: 'School Management Team',
        email: 'admin@school.com'
      },
      servers: [
        {
          url: 'http://localhost:5000',
          description: 'Development server'
        }
      ]
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [
      {
        bearerAuth: []
      }
    ]
  },
  apis: ['./routes/*.js']
};

const specs = swaggerJsdoc(swaggerOptions);

// Swagger documentation endpoint
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'School Management API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Debug endpoint to test static file serving
app.get('/debug/uploads', (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const uploadsDir = path.join(__dirname, 'uploads');
  const profilesDir = path.join(uploadsDir, 'profiles');
  
  try {
    const files = fs.readdirSync(profilesDir);
    const fileInfo = files.map(file => {
      const filePath = path.join(profilesDir, file);
      const stats = fs.statSync(filePath);
      return {
        name: file,
        size: stats.size,
        path: `/uploads/profiles/${file}`,
        fullPath: filePath
      };
    });
    
    res.json({
      success: true,
      uploadsDir,
      profilesDir,
      files: fileInfo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Test endpoint to serve a specific image file
app.get('/test-image/:filename', (req, res) => {
  const fs = require('fs');
  const path = require('path');
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'uploads', 'profiles', filename);
  
  try {
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      console.log(`📸 Serving test image: ${filename}, size: ${stats.size} bytes`);
      
      // Set proper content type
      if (filename.endsWith('.jpg') || filename.endsWith('.jpeg')) {
        res.setHeader('Content-Type', 'image/jpeg');
      } else if (filename.endsWith('.png')) {
        res.setHeader('Content-Type', 'image/png');
      } else if (filename.endsWith('.gif')) {
        res.setHeader('Content-Type', 'image/gif');
      }
      
      // Read and send the file directly
      const fileBuffer = fs.readFileSync(filePath);
      res.setHeader('Content-Length', fileBuffer.length);
      res.send(fileBuffer);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/grades', gradeRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/announcements', announcementRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/academic', academicRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/holidays', holidayRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/assignments', submissionsRoutes);
app.use('/api/associations', associationsRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Initialize database and start server
const startServer = async () => {
  try {
    // Test database connection
    await testConnection();
    
    // Initialize database tables
    await initializeDatabase();
    
    // Start server
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});

// Start the server
startServer();

module.exports = app;

