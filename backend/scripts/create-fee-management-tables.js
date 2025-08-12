const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { pool } = require('../config/database');

async function createFeeManagementTables() {
  const connection = await pool.getConnection();
  
  try {
    console.log('💰 Creating fee management tables...');
    
    // Fee Structure table - defines fee amounts for different grades/classes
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
    
    // Student Fees table - tracks each student's fee obligations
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
    
    // Payments table - records all payment transactions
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
    
    // Payment Documents table - for storing payment receipts/proof
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS payment_documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        payment_id INT NOT NULL,
        document_type ENUM('receipt', 'bank_slip', 'screenshot', 'other') NOT NULL,
        file_path VARCHAR(500) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_size INT,
        mime_type VARCHAR(100),
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE CASCADE
      )
    `);
    
    console.log('✅ Fee management tables created successfully');
    
    // Now populate with sample fee structure data
    console.log('📊 Populating fee structure...');
    
    const currentYear = new Date().getFullYear();
    const academicYear = `${currentYear}-${currentYear + 1}`;
    
    const feeStructures = [
      { grade: 'Grade 8', tuition: 18000, admission: 2000, library: 500, lab: 800, sports: 300, misc: 400 },
      { grade: 'Grade 9', tuition: 20000, admission: 2000, library: 600, lab: 1000, sports: 400, misc: 500 },
      { grade: 'Grade 10', tuition: 22000, admission: 2500, library: 700, lab: 1200, sports: 500, misc: 600 },
      { grade: 'Grade 11', tuition: 25000, admission: 3000, library: 800, lab: 1500, sports: 600, misc: 700 },
      { grade: 'Grade 12', tuition: 28000, admission: 3000, library: 900, lab: 1800, sports: 700, misc: 800 }
    ];
    
    for (const fee of feeStructures) {
      await connection.execute(`
        INSERT INTO fee_structure (
          grade, academic_year, tuition_fee, admission_fee, library_fee, 
          lab_fee, sports_fee, miscellaneous_fee
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        tuition_fee = VALUES(tuition_fee),
        admission_fee = VALUES(admission_fee),
        library_fee = VALUES(library_fee),
        lab_fee = VALUES(lab_fee),
        sports_fee = VALUES(sports_fee),
        miscellaneous_fee = VALUES(miscellaneous_fee)
      `, [
        fee.grade, academicYear, fee.tuition, fee.admission, 
        fee.library, fee.lab, fee.sports, fee.misc
      ]);
    }
    
    console.log(`✅ Added fee structures for academic year ${academicYear}`);
    
    // Display created tables
    const [tables] = await connection.execute(`
      SELECT TABLE_NAME, TABLE_ROWS 
      FROM information_schema.TABLES 
      WHERE TABLE_SCHEMA = ? 
      AND TABLE_NAME IN ('fee_structure', 'student_fees', 'payments', 'payment_documents')
    `, [process.env.DB_NAME || 'school_management']);
    
    console.log('\n📋 Fee management tables:');
    tables.forEach(table => {
      console.log(`  - ${table.TABLE_NAME}: ${table.TABLE_ROWS} rows`);
    });
    
    console.log('\n🎉 Fee management database setup completed!');
    
  } catch (error) {
    console.error('❌ Fee management table creation failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Run if called directly
if (require.main === module) {
  createFeeManagementTables()
    .then(() => {
      console.log('Fee management setup completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Fee management setup failed:', error);
      process.exit(1);
    });
}

module.exports = { createFeeManagementTables };
