const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// SQLite database path
const dbPath = path.join(__dirname, '../school_management.db');

async function createAdminUser() {
  return new Promise((resolve, reject) => {
    const db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('❌ SQLite connection error:', err.message);
        reject(err);
        return;
      }
      console.log('✅ Connected to SQLite database');
    });

    // Check if admin user already exists
    db.get('SELECT id, name, email, role FROM users WHERE email = ?', ['admin@springfield.edu'], async (err, row) => {
      if (err) {
        console.error('❌ Error checking existing user:', err.message);
        db.close();
        reject(err);
        return;
      }

      if (row) {
        console.log('✅ Admin user already exists');
        console.log('📋 Admin user details:', row);
        db.close();
        resolve(row);
        return;
      }

      // Create admin user
      try {
        const hashedPassword = await bcrypt.hash('admin123', 10);
        
        db.run(
          `INSERT INTO users (name, email, password, role, phone, address) 
           VALUES (?, ?, ?, ?, ?, ?)`,
          [
            'Admin User',
            'admin@springfield.edu',
            hashedPassword,
            'admin',
            '+1 (555) 123-4567',
            '123 Education Street, Springfield, ST 12345'
          ],
          function(err) {
            if (err) {
              console.error('❌ Error creating admin user:', err.message);
              db.close();
              reject(err);
              return;
            }

            console.log('✅ Admin user created successfully');
            console.log('📋 Admin user details:');
            console.log(`  - ID: ${this.lastID}`);
            console.log(`  - Name: Admin User`);
            console.log(`  - Email: admin@springfield.edu`);
            console.log(`  - Password: admin123`);
            console.log(`  - Role: admin`);

            db.close();
            resolve({ id: this.lastID, name: 'Admin User', email: 'admin@springfield.edu', role: 'admin' });
          }
        );
      } catch (error) {
        console.error('❌ Error hashing password:', error.message);
        db.close();
        reject(error);
      }
    });
  });
}

// Run the script
createAdminUser()
  .then(() => {
    console.log('\n🏁 Admin user setup completed');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Admin user setup failed:', error.message);
    process.exit(1);
  });
