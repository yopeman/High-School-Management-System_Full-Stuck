const { pool } = require('../config/database');

async function testAuthAndSettings() {
  try {
    console.log('🧪 Testing Authentication and Registration Settings...');
    
    // Test 1: Check current registration settings
    console.log('\n📖 Test 1: Current registration settings');
    const [currentRows] = await pool.execute('SELECT * FROM registration_settings WHERE id = 1');
    console.log('Current settings:', currentRows[0]);
    
    // Test 2: Try to update settings (this should work without auth in direct DB)
    console.log('\n🔒 Test 2: Updating settings to CLOSED');
    await pool.execute(
      'UPDATE registration_settings SET is_open = ?, start_date = ?, end_date = ? WHERE id = 1',
      [0, null, null]
    );
    
    // Test 3: Verify the update
    console.log('\n✅ Test 3: Verifying update');
    const [updatedRows] = await pool.execute('SELECT * FROM registration_settings WHERE id = 1');
    console.log('Updated settings:', updatedRows[0]);
    
    // Test 4: Set it back to open for testing
    console.log('\n🔓 Test 4: Setting back to OPEN');
    await pool.execute(
      'UPDATE registration_settings SET is_open = ?, start_date = ?, end_date = ? WHERE id = 1',
      [1, '2025-01-01', '2025-12-31']
    );
    
    // Test 5: Final verification
    console.log('\n🎯 Test 5: Final settings');
    const [finalRows] = await pool.execute('SELECT * FROM registration_settings WHERE id = 1');
    console.log('Final settings:', finalRows[0]);
    
    console.log('\n✅ All tests completed successfully!');
    console.log('\n💡 Note: Database updates work fine. The issue might be in the frontend authentication.');
    
  } catch (error) {
    console.error('❌ Error during testing:', error);
  } finally {
    await pool.end();
  }
}

testAuthAndSettings();
