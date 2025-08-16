# 🚨 QUICK FIX: Server Error 500 - MySQL Connection Issue

## ❌ Problem
Your server is returning 500 Internal Server Error because it can't connect to MySQL.

## ✅ Solution (3 Simple Steps)

### Step 1: Set MySQL Password
Open **Command Prompt as Administrator** and run:

```bash
# Connect to MySQL (no password needed initially)
mysql -u root

# In MySQL, set a password:
ALTER USER 'root'@'localhost' IDENTIFIED BY 'password123';
FLUSH PRIVILEGES;
EXIT;
```

### Step 2: Test Connection
```bash
cd backend
node test-connection.js
```

You should see: `✅ Basic connection successful!`

### Step 3: Start Server
```bash
npm start
```

You should see: `🚀 Server is running on port 5000`

## 🔧 Alternative: Create New MySQL User

If you don't want to change root password:

```bash
mysql -u root

# Create new user:
CREATE USER 'school_user'@'localhost' IDENTIFIED BY 'school123';
GRANT ALL PRIVILEGES ON school_management.* TO 'school_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

Then update `db-config.js`:
```javascript
user: 'school_user',
password: 'school123'
```

## 🚀 After Fix

1. **Server will start** on port 5000
2. **Login will work** with sample users:
   - Teacher: `john.smith@school.com` / any password
   - Admin: `admin@school.com` / any password
3. **Teacher dashboard** will show real data

## 📞 Still Having Issues?

1. **Make sure MySQL is running** (check Services on Windows)
2. **Try the alternative user method** above
3. **Check if port 3306 is free** (MySQL default port)

## 🎯 Expected Result

After fixing, you should see:
```
🔌 Testing database connection...
✅ Database connection successful
📋 Initializing database tables...
✅ Database tables initialized
🚀 Server is running on port 5000
```

**The login error will be gone!** 🎉

