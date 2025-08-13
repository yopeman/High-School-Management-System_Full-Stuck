const mysql = require('mysql2/promise');

async function createFeeTables() {
  let connection;
  
  try {
    console.log('🔍 Creating fee management tables...');
    
    // Get database config from environment or use defaults
    const dbConfig = {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'school_management',
      port: process.env.DB_PORT || 3306
    };
    
    console.log('📊 Database config:', { ...dbConfig, password: '***' });
    
    // Create connection
    connection = await mysql.createConnection(dbConfig);
    console.log('✅ Connected to database successfully');
    
    // Create fee structure table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS fee_structure (
        id INT AUTO_INCREMENT PRIMARY KEY,
        grade VARCHAR(20) NOT NULL,
        academic_year VARCHAR(10) NOT NULL,
        tuition_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
        admission_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
        library_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
        laboratory_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
        other_fees DECIMAL(10,2) NOT NULL DEFAULT 0,
        total_fee DECIMAL(10,2) NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY unique_grade_year (grade, academic_year)
      )
    `);
    console.log('✅ Fee structure table created');
    
    // Create student fees table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS student_fees (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        academic_year VARCHAR(10) NOT NULL,
        total_fee_amount DECIMAL(10,2) NOT NULL,
        discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
        final_fee_amount DECIMAL(10,2) NOT NULL,
        due_date DATE NOT NULL,
        status ENUM('pending', 'partial', 'paid', 'overdue') NOT NULL DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
      )
    `);
    console.log('✅ Student fees table created');
    
    // Create payments table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS payments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_fee_id INT NOT NULL,
        amount DECIMAL(10,2) NOT NULL,
        payment_method ENUM('cash', 'bank_transfer', 'credit_card', 'debit_card', 'check', 'online') NOT NULL,
        payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
        approval_status ENUM('pending_approval', 'approved', 'rejected') NOT NULL DEFAULT 'pending_approval',
        transaction_id VARCHAR(100),
        receipt_number VARCHAR(100),
        notes TEXT,
        approved_by INT,
        approved_at TIMESTAMP NULL,
        rejection_reason TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (student_fee_id) REFERENCES student_fees(id) ON DELETE CASCADE,
        FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);
    console.log('✅ Payments table created');
    
    // Insert sample fee structure data
    console.log('📝 Inserting sample fee structure...');
    await connection.execute(`
      INSERT IGNORE INTO fee_structure (grade, academic_year, tuition_fee, admission_fee, library_fee, laboratory_fee, other_fees, total_fee) VALUES
      ('Grade 8', '2024-2025', 4000, 1000, 200, 300, 500, 6000),
      ('Grade 9', '2024-2025', 4500, 1000, 200, 300, 500, 6500),
      ('Grade 10', '2024-2025', 5000, 1000, 200, 300, 500, 7000),
      ('Grade 11', '2024-2025', 5200, 1000, 200, 300, 500, 7200),
      ('Grade 12', '2024-2025', 5500, 1000, 200, 300, 500, 7500)
    `);
    console.log('✅ Sample fee structure inserted');
    
    // Insert sample student fees
    console.log('📝 Inserting sample student fees...');
    await connection.execute(`
      INSERT IGNORE INTO student_fees (student_id, academic_year, total_fee_amount, discount_amount, final_fee_amount, due_date, status) VALUES
      (1, '2024-2025', 7000, 500, 6500, '2025-01-15', 'partial'),
      (2, '2024-2025', 6500, 0, 6500, '2025-01-10', 'paid'),
      (3, '2024-2025', 7200, 200, 7000, '2025-01-20', 'pending')
    `);
    console.log('✅ Sample student fees inserted');
    
    // Insert sample payments
    console.log('📝 Inserting sample payments...');
    await connection.execute(`
      INSERT IGNORE INTO payments (student_fee_id, amount, payment_method, status, approval_status, transaction_id) VALUES
      (1, 3000, 'bank_transfer', 'approved', 'approved', 'TXN001'),
      (1, 1500, 'bank_transfer', 'pending', 'pending_approval', 'TXN002'),
      (2, 6500, 'cash', 'approved', 'approved', 'TXN003'),
      (3, 2500, 'cash', 'pending', 'pending_approval', 'TXN004')
    `);
    console.log('✅ Sample payments inserted');
    
    console.log('🎉 Fee management tables created successfully!');
    console.log('📊 You can now test the fee management functionality.');
    
  } catch (error) {
    console.error('❌ Failed to create fee tables:', error.message);
    if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('💡 Database access denied. Please check your MySQL credentials.');
      console.error('💡 You may need to run: node setup-with-password.js');
    }
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

createFeeTables();
