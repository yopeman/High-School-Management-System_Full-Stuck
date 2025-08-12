const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { pool } = require('../config/database');

async function populateAcademicData() {
  const connection = await pool.getConnection();
  
  try {
    console.log('🎓 Populating Academic Data...');
    
    // Get existing students, classes, and subjects
    const [students] = await connection.execute(`
      SELECT s.id, s.user_id, s.roll_number, s.class_id, u.name, c.grade, c.name as class_name
      FROM students s 
      LEFT JOIN users u ON s.user_id = u.id 
      LEFT JOIN classes c ON s.class_id = c.id
    `);
    
    const [subjects] = await connection.execute('SELECT id, name, code FROM subjects');
    const [classes] = await connection.execute('SELECT id, name, grade FROM classes');
    
    console.log(`📊 Found ${students.length} students, ${subjects.length} subjects, ${classes.length} classes`);
    
    if (students.length === 0 || subjects.length === 0) {
      console.log('❌ No students or subjects found. Please run the setup script first.');
      return;
    }

    // Clear existing academic data
    console.log('🗑️ Clearing existing academic data...');
    await connection.execute('DELETE FROM grades WHERE id > 0');
    await connection.execute('DELETE FROM assignments WHERE id > 0');
    await connection.execute('DELETE FROM attendance WHERE id > 0');
    
    // Assessment types and their weights
    const assessmentTypes = [
      { type: 'exam', name: 'Midterm Exam', weight: 0.4 },
      { type: 'exam', name: 'Final Exam', weight: 0.4 },
      { type: 'quiz', name: 'Weekly Quiz', weight: 0.1 },
      { type: 'homework', name: 'Homework Assignment', weight: 0.05 },
      { type: 'project', name: 'Term Project', weight: 0.05 }
    ];

    // Grade ranges for different performance levels
    const performanceLevels = {
      excellent: { min: 90, max: 100 },
      good: { min: 80, max: 89 },
      average: { min: 70, max: 79 },
      poor: { min: 60, max: 69 },
      failing: { min: 40, max: 59 }
    };

    // Assign performance level to each student (realistic distribution)
    const assignPerformanceLevel = (studentIndex, totalStudents) => {
      const ratio = studentIndex / totalStudents;
      if (ratio < 0.15) return 'excellent';  // Top 15%
      if (ratio < 0.35) return 'good';       // Next 20%
      if (ratio < 0.70) return 'average';    // Next 35%
      if (ratio < 0.85) return 'poor';       // Next 15%
      return 'failing';                      // Bottom 15%
    };

    // Helper function to generate realistic scores
    const generateScore = (baseLevel, variation = 10) => {
      const level = performanceLevels[baseLevel];
      const baseScore = Math.random() * (level.max - level.min) + level.min;
      const variationFactor = (Math.random() - 0.5) * variation;
      return Math.max(0, Math.min(100, Math.round(baseScore + variationFactor)));
    };

    // Generate grades for each student in each subject
    console.log('📝 Generating grades...');
    let gradeCount = 0;
    
    for (const [studentIndex, student] of students.entries()) {
      const performanceLevel = assignPerformanceLevel(studentIndex, students.length);
      
      for (const subject of subjects) {
        for (const assessment of assessmentTypes) {
          const score = generateScore(performanceLevel, 8);
          const maxScore = assessment.type === 'quiz' ? 50 : 100;
          const actualScore = Math.round((score / 100) * maxScore);
          
          await connection.execute(`
            INSERT INTO grades (student_id, subject_id, class_id, assessment_type, assessment_name, score, max_score, graded_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `, [
            student.id,
            subject.id,
            student.class_id,
            assessment.type,
            `${assessment.name} - ${subject.name}`,
            actualScore,
            maxScore,
            1 // Admin user ID
          ]);
          gradeCount++;
        }
      }
    }

    console.log(`✅ Generated ${gradeCount} grade records`);

    // Generate assignments
    console.log('📋 Generating assignments...');
    const assignmentTemplates = [
      { title: 'Chapter Review', description: 'Complete chapter review questions', type: 'homework' },
      { title: 'Research Project', description: 'Research and present on assigned topic', type: 'project' },
      { title: 'Lab Report', description: 'Write detailed lab experiment report', type: 'homework' },
      { title: 'Problem Set', description: 'Solve assigned mathematical problems', type: 'homework' },
      { title: 'Essay Assignment', description: 'Write analytical essay on given topic', type: 'homework' }
    ];

    let assignmentCount = 0;
    for (const classItem of classes) {
      for (const subject of subjects) {
        for (const template of assignmentTemplates) {
          const dueDate = new Date();
          dueDate.setDate(dueDate.getDate() + Math.floor(Math.random() * 30) + 1);
          
          await connection.execute(`
            INSERT INTO assignments (title, description, class_id, subject_id, due_date, max_score, created_by)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `, [
            `${template.title} - ${subject.name}`,
            template.description,
            classItem.id,
            subject.id,
            dueDate.toISOString().slice(0, 19).replace('T', ' '),
            100,
            1 // Admin user ID
          ]);
          assignmentCount++;
        }
      }
    }

    console.log(`✅ Generated ${assignmentCount} assignments`);

    // Generate attendance records for the last 30 days
    console.log('📅 Generating attendance records...');
    let attendanceCount = 0;
    const today = new Date();
    
    for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
      const attendanceDate = new Date(today);
      attendanceDate.setDate(attendanceDate.getDate() - dayOffset);
      
      // Skip weekends
      if (attendanceDate.getDay() === 0 || attendanceDate.getDay() === 6) continue;
      
      for (const student of students) {
        if (!student.class_id) continue;
        
        // Realistic attendance patterns
        let status = 'present';
        const rand = Math.random();
        
        if (rand < 0.05) status = 'absent';      // 5% absent
        else if (rand < 0.08) status = 'late';   // 3% late
        
        await connection.execute(`
          INSERT IGNORE INTO attendance (student_id, class_id, date, status, marked_by)
          VALUES (?, ?, ?, ?, ?)
        `, [
          student.id,
          student.class_id,
          attendanceDate.toISOString().slice(0, 10),
          status,
          1 // Admin user ID
        ]);
        attendanceCount++;
      }
    }

    console.log(`✅ Generated ${attendanceCount} attendance records`);

    // Display summary statistics
    console.log('\n📊 Academic Data Summary:');
    
    const [gradeStats] = await connection.execute(`
      SELECT 
        AVG(percentage) as avg_score,
        COUNT(*) as total_grades,
        COUNT(DISTINCT student_id) as students_with_grades
      FROM grades
    `);
    
    const [attendanceStats] = await connection.execute(`
      SELECT 
        status,
        COUNT(*) as count,
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM attendance), 2) as percentage
      FROM attendance 
      GROUP BY status
    `);

    console.log(`📈 Average Score: ${Math.round(gradeStats[0].avg_score)}%`);
    console.log(`📝 Total Grades: ${gradeStats[0].total_grades}`);
    console.log(`👥 Students with Grades: ${gradeStats[0].students_with_grades}`);
    console.log('\n📅 Attendance Breakdown:');
    
    attendanceStats.forEach(stat => {
      console.log(`   ${stat.status}: ${stat.count} (${stat.percentage}%)`);
    });

    console.log('\n🎉 Academic data population completed successfully!');

  } catch (error) {
    console.error('❌ Academic data population failed:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// Run if called directly
if (require.main === module) {
  populateAcademicData()
    .then(() => {
      console.log('Academic data population completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Academic data population failed:', error);
      process.exit(1);
    });
}

module.exports = { populateAcademicData };
