// Database Configuration - Update these values for your MySQL setup
module.exports = {
  host: 'localhost',
  user: 'root',           // Change this to your MySQL username
  password: '123456789ab..', // ⚠️ UPDATE THIS with your MySQL password
  database: 'school_management',
  port: 3306
};

// Common MySQL setup scenarios:
// 1. If you have no password: password: ''
// 2. If you have a password: password: 'your_password_here'
// 3. If you use a different user: user: 'your_username', password: 'your_password'
// 4. If MySQL is on different host: host: 'your_host_ip'

// 🔧 QUICK FIX: If you're getting "Access denied" errors:
// 1. Open MySQL command line: mysql -u root -p
// 2. Set password: ALTER USER 'root'@'localhost' IDENTIFIED BY 'password123';
// 3. Update the password field above (already set to 'password123')
// 4. Run: node test-connection.js
