@echo off
echo 🚀 Starting School Management Backend Server...
echo.

echo 📋 Checking if Node.js is installed...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed or not in PATH
    echo 💡 Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found
echo.

echo 🔌 Testing database connection...
node test-connection.js
if %errorlevel% neq 0 (
    echo.
    echo ⚠️  Database connection failed!
    echo 💡 Please fix MySQL connection first:
    echo    1. Open Command Prompt as Administrator
    echo    2. Run: mysql -u root
    echo    3. In MySQL run: ALTER USER 'root'@'localhost' IDENTIFIED BY 'password123';
    echo    4. Then: FLUSH PRIVILEGES; EXIT;
    echo    5. Run this batch file again
    echo.
    pause
    exit /b 1
)

echo.
echo ✅ Database connection successful!
echo.

echo 🚀 Starting server...
npm start

pause

