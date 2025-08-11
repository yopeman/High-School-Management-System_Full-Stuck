const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { pool } = require('../config/database');

async function assignStudentsRandomly() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🔄 Starting random student-class assignment...');
    
    // Get all students without class assignment
    const [studentsWithoutClass] = await connection.execute(`
      SELECT s.id, s.grade, s.roll_number, u.name
      FROM students s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.class_id IS NULL
    `);
    
    if (studentsWithoutClass.length === 0) {
      console.log('✅ All students are already assigned to classes');
      return;
    }
    
    console.log(`📊 Found ${studentsWithoutClass.length} students without class assignment`);
    
    // Group students by grade
    const studentsByGrade = {};
    studentsWithoutClass.forEach(student => {
      if (!studentsByGrade[student.grade]) {
        studentsByGrade[student.grade] = [];
      }
      studentsByGrade[student.grade].push(student);
    });
    
    // Process each grade
    for (const [grade, students] of Object.entries(studentsByGrade)) {
      console.log(`🎯 Processing grade ${grade} with ${students.length} students`);
      
      // Get available classes for this grade
      const [availableClasses] = await connection.execute(`
        SELECT c.id, c.name, c.capacity,
               COUNT(s.id) as current_students
        FROM classes c
        LEFT JOIN students s ON c.id = s.class_id
        WHERE c.grade = ?
        GROUP BY c.id, c.name, c.capacity
        HAVING current_students < c.capacity
        ORDER BY current_students ASC
      `, [grade]);
      
      if (availableClasses.length === 0) {
        console.log(`⚠️  No available classes found for grade ${grade}`);
        continue;
      }
      
      console.log(`📚 Found ${availableClasses.length} available classes for grade ${grade}`);
      
      // Shuffle students for random assignment
      const shuffledStudents = [...students].sort(() => Math.random() - 0.5);
      
      let classIndex = 0;
      for (const student of shuffledStudents) {
        const targetClass = availableClasses[classIndex];
        
        // Check if class still has capacity
        const [capacityCheck] = await connection.execute(`
          SELECT COUNT(*) as current_count
          FROM students
          WHERE class_id = ?
        `, [targetClass.id]);
        
        if (capacityCheck[0].current_count >= targetClass.capacity) {
          // Move to next class
          classIndex = (classIndex + 1) % availableClasses.length;
          
          // If we've cycled through all classes, they might all be full
          const allFull = availableClasses.every(async (cls) => {
            const [check] = await connection.execute(`
              SELECT COUNT(*) as current_count
              FROM students
              WHERE class_id = ?
            `, [cls.id]);
            return check[0].current_count >= cls.capacity;
          });
          
          if (allFull) {
            console.log(`⚠️  All classes are full for grade ${grade}`);
            break;
          }
          continue;
        }
        
        // Assign student to class
        await connection.execute(`
          UPDATE students 
          SET class_id = ?, class = ?
          WHERE id = ?
        `, [targetClass.id, targetClass.name, student.id]);
        
        console.log(`✅ Assigned ${student.name} (${student.roll_number}) to class ${targetClass.name}`);
        
        // Move to next class for even distribution
        classIndex = (classIndex + 1) % availableClasses.length;
      }
    }
    
    console.log('✅ Random class assignment completed successfully');
    
    // Show assignment summary
    const [summary] = await connection.execute(`
      SELECT 
        c.grade,
        c.name as class_name,
        c.capacity,
        COUNT(s.id) as assigned_students,
        u.name as teacher_name
      FROM classes c
      LEFT JOIN students s ON c.id = s.class_id
      LEFT JOIN teachers t ON c.teacher_id = t.id
      LEFT JOIN users u ON t.user_id = u.id
      GROUP BY c.id, c.grade, c.name, c.capacity, u.name
      ORDER BY c.grade, c.name
    `);
    
    console.log('\n📊 Assignment Summary:');
    console.log('Grade | Class | Students/Capacity | Teacher');
    console.log('------|-------|-------------------|--------');
    summary.forEach(row => {
      const teacher = row.teacher_name || 'Not assigned';
      console.log(`${row.grade.padEnd(5)} | ${row.class_name.padEnd(5)} | ${row.assigned_students}/${row.capacity}`.padEnd(17) + ` | ${teacher}`);
    });
    
  } catch (error) {
    console.error('❌ Random assignment failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Run the assignment
if (require.main === module) {
  assignStudentsRandomly()
    .then(() => {
      console.log('Random assignment completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Random assignment failed:', error);
      process.exit(1);
    });
}

module.exports = { assignStudentsRandomly };
