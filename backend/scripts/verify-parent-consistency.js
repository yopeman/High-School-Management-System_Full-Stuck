require('dotenv').config();
const { pool } = require('../config/database');

async function verifyParentConsistency() {
  try {
    console.log('🔍 Verifying parent data consistency between fee management and user management...\n');
    
    const connection = await pool.getConnection();
    
    // 1. Get all parent users from users table
    console.log('📋 Step 1: Getting all parent users from users table...');
    const [parentUsers] = await connection.execute(`
      SELECT id, name, email, phone, role, created_at
      FROM users 
      WHERE role = 'parent'
      ORDER BY id
    `);
    
    console.log(`Found ${parentUsers.length} parent users in users table:`);
    parentUsers.forEach(parent => {
      console.log(`  - ID: ${parent.id}, Name: ${parent.name}, Email: ${parent.email}, Phone: ${parent.phone || 'N/A'}`);
    });
    
    // 2. Get all students with their parent information
    console.log('\n📋 Step 2: Getting all students with parent information...');
    const [studentsWithParents] = await connection.execute(`
      SELECT 
        s.id as student_id,
        s.roll_number,
        u_student.name as student_name,
        s.parent_id,
        u_parent.name as parent_name,
        u_parent.email as parent_email,
        u_parent.phone as parent_phone
      FROM students s
      JOIN users u_student ON s.user_id = u_student.id
      LEFT JOIN users u_parent ON s.parent_id = u_parent.id
      ORDER BY s.id
    `);
    
    console.log(`Found ${studentsWithParents.length} students:`);
    studentsWithParents.forEach(student => {
      if (student.parent_id) {
        console.log(`  - Student: ${student.student_name} (${student.roll_number}) -> Parent: ${student.parent_name} (${student.parent_email})`);
      } else {
        console.log(`  - Student: ${student.student_name} (${student.roll_number}) -> No parent assigned`);
      }
    });
    
    // 3. Check for orphaned parent references
    console.log('\n📋 Step 3: Checking for orphaned parent references...');
    const [orphanedParents] = await connection.execute(`
      SELECT DISTINCT s.parent_id
      FROM students s
      LEFT JOIN users u ON s.parent_id = u.id
      WHERE s.parent_id IS NOT NULL AND u.id IS NULL
    `);
    
    if (orphanedParents.length > 0) {
      console.log(`⚠️  Found ${orphanedParents.length} orphaned parent references:`);
      orphanedParents.forEach(orphan => {
        console.log(`  - Parent ID: ${orphan.parent_id} (referenced by students but not found in users table)`);
      });
    } else {
      console.log('✅ No orphaned parent references found');
    }
    
    // 4. Check for students without parent assignments
    console.log('\n📋 Step 4: Checking for students without parent assignments...');
    const [studentsWithoutParents] = await connection.execute(`
      SELECT COUNT(*) as count
      FROM students 
      WHERE parent_id IS NULL
    `);
    
    console.log(`Found ${studentsWithoutParents[0].count} students without parent assignments`);
    
    // 5. Verify fee management parent data consistency
    console.log('\n📋 Step 5: Verifying fee management parent data consistency...');
    const [feeParentData] = await connection.execute(`
      SELECT DISTINCT
        s.parent_id,
        u_parent.name as parent_name,
        u_parent.email as parent_email,
        u_parent.phone as parent_phone
      FROM student_fees sf
      JOIN students s ON sf.student_id = s.id
      LEFT JOIN users u_parent ON s.parent_id = u_parent.id
      WHERE s.parent_id IS NOT NULL
      ORDER BY s.parent_id
    `);
    
    console.log(`Fee management references ${feeParentData.length} unique parents:`);
    feeParentData.forEach(parent => {
      console.log(`  - Parent ID: ${parent.parent_id}, Name: ${parent.parent_name}, Email: ${parent.parent_email}, Phone: ${parent.phone || 'N/A'}`);
    });
    
    // 6. Summary
    console.log('\n📊 SUMMARY:');
    console.log(`  - Total parent users: ${parentUsers.length}`);
    console.log(`  - Students with parents: ${studentsWithParents.filter(s => s.parent_id).length}`);
    console.log(`  - Students without parents: ${studentsWithoutParents[0].count}`);
    console.log(`  - Orphaned parent references: ${orphanedParents.length}`);
    console.log(`  - Fee management parent references: ${feeParentData.length}`);
    
    if (orphanedParents.length === 0) {
      console.log('\n✅ PARENT DATA CONSISTENCY VERIFIED: All parent references in fee management are properly aligned with user management!');
    } else {
      console.log('\n⚠️  PARENT DATA INCONSISTENCY DETECTED: Some parent references are orphaned and need to be fixed.');
    }
    
    connection.release();
    
  } catch (error) {
    console.error('❌ Error verifying parent consistency:', error);
  }
}

// Run the verification
verifyParentConsistency()
  .then(() => {
    console.log('\n🏁 Parent consistency verification completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Verification failed:', error);
    process.exit(1);
  });
