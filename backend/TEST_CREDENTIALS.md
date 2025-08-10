# Test Credentials

## 🎯 Available Test Users

The following test users have been added to the database for development and testing purposes:

### 👨‍💼 Admin User
- **Email**: `admin@school.com`
- **Password**: `admin123`
- **Role**: `admin`
- **Access**: Full system access, can manage all users, classes, and system settings

### 👨‍🏫 Teacher User
- **Email**: `teacher@school.com`
- **Password**: `teacher123`
- **Role**: `teacher`
- **Access**: Can manage classes, grades, attendance, and student information

### 👨‍👩‍👧‍👦 Parent User
- **Email**: `parent@school.com`
- **Password**: `parent123`
- **Role**: `parent`
- **Access**: Can view child's grades, attendance, and communicate with teachers

### 👨‍🎓 Student User
- **Email**: `student@school.com`
- **Password**: `student123`
- **Role**: `student`
- **Access**: Can view grades, assignments, and personal information

## 🚀 How to Use

### 1. **Frontend Login**
1. Navigate to `http://localhost:3000/login`
2. Use any of the above credentials
3. You'll be redirected to the appropriate dashboard based on your role

### 2. **API Testing**
You can also test the API directly using these credentials:

```bash
# Login example
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@school.com",
    "password": "admin123"
  }'
```

### 3. **Dashboard Access**
- **Admin Dashboard**: `http://localhost:3000/dashboard/admin`
- **Teacher Dashboard**: `http://localhost:3000/dashboard/teacher`
- **Parent Dashboard**: `http://localhost:3000/dashboard/parent`
- **Student Dashboard**: `http://localhost:3000/dashboard/student`

## 🔄 Updating Credentials

To update these test credentials:

1. **Modify the script**: Edit `scripts/add-test-users.js`
2. **Run the script**: `node scripts/add-test-users.js`
3. **Or manually update**: Use the API endpoints or database directly

## 🛡️ Security Note

⚠️ **Important**: These are test credentials for development purposes only. 

- **Do NOT use these in production**
- **Change passwords** before deploying to production
- **Remove or disable** these accounts in production environments

## 📊 Database Status

All test users are stored in the `users` table with:
- ✅ Properly hashed passwords (using bcrypt)
- ✅ Correct role assignments
- ✅ Unique email addresses
- ✅ Timestamps for creation and updates

## 🎯 Next Steps

1. **Test the login flow** with each user type
2. **Verify dashboard access** and functionality
3. **Test role-based permissions** and access controls
4. **Update credentials** as needed for your specific use case

---

**Last Updated**: August 8, 2025
**Script Location**: `scripts/add-test-users.js`



