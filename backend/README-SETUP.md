# 🚀 Simple MySQL Setup Guide

## Prerequisites
- MySQL server running on your machine
- Node.js installed

## Quick Setup

### 1. Configure Database Connection
Edit `db-config.js` with your MySQL credentials:

```javascript
module.exports = {
  host: 'localhost',
  user: 'root',           // Your MySQL username
  password: 'your_password', // Your MySQL password
  database: 'school_management',
  port: 3306
};
```

### 2. Common MySQL Scenarios

#### Option A: No Password (Default MySQL setup)
```javascript
password: ''
```

#### Option B: With Password
```javascript
password: 'your_password_here'
```

#### Option C: Different User
```javascript
user: 'your_username',
password: 'your_password'
```

### 3. Run Setup Script
```bash
node setup-simple-mysql.js
```

This will:
- Create the `school_management` database
- Create all necessary tables
- Insert sample data for testing

### 4. Sample Data Created
- **2 Teachers**: John Smith (Math), Sarah Johnson (Science)
- **2 Classes**: Grade 10A, Grade 10B
- **3 Students**: Alex, Emma, James
- **2 Assignments** with submissions
- **Attendance records** for today

### 5. Test Teacher Dashboard
After setup, the teacher dashboard will show:
- Total Students: 2 (for John Smith's class)
- Total Classes: 1
- Pending Grades: 0
- New Submissions: 3

## Troubleshooting

### Connection Denied Error
1. Make sure MySQL is running
2. Check username/password in `db-config.js`
3. Try connecting with MySQL client to verify credentials

### Database Not Found
The setup script will create the database automatically.

### Tables Already Exist
The script uses `CREATE TABLE IF NOT EXISTS` so it's safe to run multiple times.

## Start Backend Server
```bash
npm start
```

The teacher dashboard API endpoints will now work with real data! 🎉

