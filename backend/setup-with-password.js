const mysql = require('mysql2/promise');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function setupWithPassword() {
  try {
    console.log('🚀 Setting up School Management System with MySQL...');
    
    // Get MySQL password from user
    const password = await question('Enter your MySQL root password (or press Enter if no password): ');
    
    console.log('\n🔍 Testing MySQL connection...');
    
    // Test connection
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: password,
      port: 3306
    });
    
    console.log('✅ Connected to MySQL successfully');
    
    // Create database
    console.log('📊 Creating school_management database...');
    await connection.execute('CREATE DATABASE IF NOT EXISTS school_management');
    console.log('✅ Database created successfully');
    
    // Close connection and reconnect to the specific database
    await connection.end();
    
    const dbConnection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: password,
      database: 'school_management',
      port: 3306
    });
    
    console.log('✅ Connected to school_management database');
    
    // Create fee management tables
    console.log('💰 Creating fee management tables...');
    await createFeeTables(dbConnection);
    
    // Create other tables
    console.log('🔄 Creating other tables...');
    await createOtherTables(dbConnection);
    
    // Populate with sample data
    console.log('🎲 Populating with sample data...');
    await populateSampleData(dbConnection);
    
    // Create fee data
    console.log('💳 Creating fee data...');
    await createFeeData(dbConnection);
    
    await dbConnection.end();
    
    console.log('\n🎉 Setup complete! You can now:');
    console.log('1. Start the backend: node server.js');
    console.log('2. Start the frontend: cd ../frontend && npm run dev');
    console.log('3. Login as admin: admin@school.com / password123');
    
    console.log('\n📝 Create a .env file in the backend directory with:');
    console.log('DB_HOST=localhost');
    console.log('DB_USER=root');
    console.log(`DB_PASSWORD=${password}`);
    console.log('DB_NAME=school_management');
    console.log('DB_PORT=3306');
    console.log('JWT_SECRET=super-secret-jwt-key-for-development-only');
    console.log('PORT=5000');
    console.log('FRONTEND_URL=http://localhost:3000');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

async function createFeeTables(connection) {
  // Fee Structure table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS fee_structure (
      id INT AUTO_INCREMENT PRIMARY KEY,
      grade VARCHAR(20) NOT NULL,
      academic_year VARCHAR(10) NOT NULL,
      tuition_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
      admission_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
      library_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
      lab_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
      sports_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
      miscellaneous_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
      total_annual_fee DECIMAL(10,2) GENERATED ALWAYS AS (
        tuition_fee + admission_fee + library_fee + lab_fee + sports_fee + miscellaneous_fee
      ) STORED,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      UNIQUE KEY unique_grade_year (grade, academic_year)
    )
  `);
  
  // Student Fees table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS student_fees (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_id INT NOT NULL,
      fee_structure_id INT NOT NULL,
      academic_year VARCHAR(10) NOT NULL,
      total_fee_amount DECIMAL(10,2) NOT NULL,
      discount_amount DECIMAL(10,2) DEFAULT 0,
      final_fee_amount DECIMAL(10,2) GENERATED ALWAYS AS (
        total_fee_amount - discount_amount
      ) STORED,
      due_date DATE NOT NULL,
      status ENUM('pending', 'partial', 'paid', 'overdue') NOT NULL DEFAULT 'pending',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY (fee_structure_id) REFERENCES fee_structure(id) ON DELETE CASCADE,
      UNIQUE KEY unique_student_year (student_id, academic_year)
    )
  `);
  
  // Payments table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS payments (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_fee_id INT NOT NULL,
      payment_method ENUM('cash', 'bank_transfer', 'credit_card', 'debit_card', 'check', 'online') NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      transaction_id VARCHAR(100),
      payment_date DATETIME NOT NULL,
      status ENUM('pending', 'approved', 'rejected', 'failed') NOT NULL DEFAULT 'pending',
      approval_status ENUM('pending_approval', 'approved', 'rejected') NOT NULL DEFAULT 'pending_approval',
      approved_by INT NULL,
      approved_at DATETIME NULL,
      rejection_reason TEXT NULL,
      receipt_number VARCHAR(50) UNIQUE,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (student_fee_id) REFERENCES student_fees(id) ON DELETE CASCADE,
      FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
    )
  `);
  
  console.log('✅ Fee management tables created');
}

async function createOtherTables(connection) {
  // Users table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('admin', 'teacher', 'parent', 'student') NOT NULL DEFAULT 'student',
      profile_image VARCHAR(500),
      phone VARCHAR(20),
      address TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  
  // Students table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      roll_number VARCHAR(50) UNIQUE NOT NULL,
      grade VARCHAR(20) NOT NULL,
      class VARCHAR(20) NOT NULL,
      class_id INT,
      parent_id INT,
      date_of_birth DATE,
      gender ENUM('male', 'female', 'other'),
      emergency_contact VARCHAR(20),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE SET NULL
    )
  `);
  
  // Classes table
  await connection.execute(`
    CREATE TABLE IF NOT EXISTS classes (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      grade VARCHAR(20) NOT NULL,
      teacher_id INT,
      capacity INT DEFAULT 30,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  
  console.log('✅ Other tables created');
}

async function populateSampleData(connection) {
  // Create admin user
  await connection.execute(`
    INSERT INTO users (name, email, password, role) 
    VALUES ('Admin User', 'admin@school.com', '$2a$10$rOz8F8g5OLvB5J4Dx.VJsOzJ8h8KvL9J6R3g7Qz9K8M7N2P6S5T4', 'admin')
    ON DUPLICATE KEY UPDATE id = id
  `);
  
  // Create sample classes
  await connection.execute(`
    INSERT INTO classes (name, grade) VALUES 
    ('Grade 10 A', 'Grade 10'),
    ('Grade 10 B', 'Grade 10'),
    ('Grade 11 A', 'Grade 11'),
    ('Grade 11 B', 'Grade 11')
    ON DUPLICATE KEY UPDATE id = id
  `);
  
  console.log('✅ Sample data populated');
}

async function createFeeData(connection) {
  // Create fee structure
  const currentYear = new Date().getFullYear();
  const academicYear = `${currentYear}-${currentYear + 1}`;
  
  await connection.execute(`
    INSERT INTO fee_structure (grade, academic_year, tuition_fee, admission_fee, library_fee, lab_fee, sports_fee, miscellaneous_fee) VALUES 
    ('Grade 10', '${academicYear}', 22000, 2500, 700, 1200, 500, 600),
    ('Grade 11', '${academicYear}', 25000, 3000, 800, 1500, 600, 700)
    ON DUPLICATE KEY UPDATE id = id
  `);
  
  console.log('✅ Fee structure created');
}

setupWithPassword();
