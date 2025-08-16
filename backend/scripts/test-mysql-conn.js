const { testConnection } = require('../config/database');

(async () => {
  try {
    await testConnection();
    console.log('testConnection call succeeded');
  } catch (err) {
    console.error('testConnection call failed:', err.message);
    process.exit(1);
  }
})();
