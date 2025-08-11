const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { pool } = require('../config/database');

async function migrateStudentClassRelationship() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🔄 Starting student-class relationship migration...');
    
    // Check if class_id column exists
    const [columns] = await connection.execute(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'students' AND COLUMN_NAME = 'class_id'
    `, [process.env.DB_NAME || 'school_management']);

    if (columns.length === 0) {
      // Add class_id column
      await connection.execute(`ALTER TABLE students ADD COLUMN class_id INT`);
      console.log('✅ Added class_id column to students table');
    } else {
      console.log('✅ class_id column already exists');
    }

    // Check if foreign key constraint exists
    const [constraints] = await connection.execute(`
      SELECT CONSTRAINT_NAME 
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'students' AND CONSTRAINT_NAME = 'fk_student_class_id'
    `, [process.env.DB_NAME || 'school_management']);

    if (constraints.length === 0) {
      // Add foreign key constraint
      await connection.execute(`
        ALTER TABLE students 
        ADD CONSTRAINT fk_student_class_id 
        FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL
      `);
      console.log('✅ Added foreign key constraint');
    } else {
      console.log('✅ Foreign key constraint already exists');
    }
    
    console.log('✅ Added class_id column and foreign key constraint');
    
    // Update existing students to link with proper class_id
    const [students] = await connection.execute(`
      SELECT s.id, s.grade, s.class
      FROM students s
      WHERE s.class_id IS NULL
    `);
    
    console.log(`📊 Found ${students.length} students to update`);
    
    for (const student of students) {
      // Find matching class
      const [classes] = await connection.execute(`
        SELECT id FROM classes 
        WHERE grade = ? AND name = ?
        LIMIT 1
      `, [student.grade, student.class]);
      
      if (classes.length > 0) {
        // Update student with class_id
        await connection.execute(`
          UPDATE students 
          SET class_id = ? 
          WHERE id = ?
        `, [classes[0].id, student.id]);
        
        console.log(`✅ Updated student ${student.id} with class_id ${classes[0].id}`);
      } else {
        console.log(`⚠️  No matching class found for student ${student.id} (grade: ${student.grade}, class: ${student.class})`);
      }
    }
    
    console.log('✅ Student-class relationship migration completed successfully');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Run the migration
if (require.main === module) {
  migrateStudentClassRelationship()
    .then(() => {
      console.log('Migration completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Migration failed:', error);
      process.exit(1);
    });
}

module.exports = { migrateStudentClassRelationship };
