const { pool } = require('../config/database');

async function testRegistrationSettings() {
  try {
    console.log('🧪 Testing Registration Settings Update...');
    
    // First, check current settings
    console.log('\n📖 Current settings:');
    const [currentRows] = await pool.execute('SELECT * FROM registration_settings WHERE id = 1');
    console.log(currentRows[0]);
    
    // Update settings to closed
    console.log('\n🔒 Updating settings to CLOSED...');
    await pool.execute(
      'UPDATE registration_settings SET is_open = ?, start_date = ?, end_date = ? WHERE id = 1',
      [0, null, null]
    );
    
    // Check updated settings
    console.log('\n✅ Updated settings:');
    const [updatedRows] = await pool.execute('SELECT * FROM registration_settings WHERE id = 1');
    console.log(updatedRows[0]);
    
    // Test opening registration with dates
    console.log('\n🔓 Testing with dates...');
    const testStartDate = '2025-01-01';
    const testEndDate = '2025-12-31';
    
    await pool.execute(
      'UPDATE registration_settings SET is_open = ?, start_date = ?, end_date = ? WHERE id = 1',
      [1, testStartDate, testEndDate]
    );
    
    // Check final settings
    console.log('\n🎯 Final test settings:');
    const [finalRows] = await pool.execute('SELECT * FROM registration_settings WHERE id = 1');
    console.log(finalRows[0]);
    
    console.log('\n✅ Registration settings test completed successfully!');
    
  } catch (error) {
    console.error('❌ Error testing registration settings:', error);
  } finally {
    await pool.end();
  }
}

testRegistrationSettings();
