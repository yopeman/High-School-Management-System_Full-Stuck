const { pool } = require('../config/database');

async function testSimpleUpdate() {
  try {
    console.log('🧪 Testing Simple Database Update...');
    
    // Check current state
    const [currentRows] = await pool.execute('SELECT * FROM registration_settings WHERE id = 1');
    console.log('Current state:', currentRows[0]);
    
    // Update to closed
    console.log('\n🔒 Setting to CLOSED...');
    await pool.execute(
      'UPDATE registration_settings SET is_open = 0, start_date = NULL, end_date = NULL WHERE id = 1'
    );
    
    // Check updated state
    const [updatedRows] = await pool.execute('SELECT * FROM registration_settings WHERE id = 1');
    console.log('Updated state:', updatedRows[0]);
    
    console.log('\n✅ Test completed!');
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await pool.end();
  }
}

testSimpleUpdate();
