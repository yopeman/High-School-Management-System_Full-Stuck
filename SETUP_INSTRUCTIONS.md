# Quick Setup Instructions to See Data in Classes Page

## Step 1: Create Environment File
Create a `.env` file in the `backend` directory with this content:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=school_management
DB_PORT=3306

# JWT Configuration
JWT_SECRET=super-secret-jwt-key-for-development-only

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000

# File Upload Configuration
MAX_FILE_SIZE=10485760
UPLOAD_PATH=./uploads
```

**Note**: Update `DB_PASSWORD` with your MySQL root password if you have one set.

## Step 2: Setup Database
1. **Make sure MySQL is running** on your system
2. **Create the database**:
   ```sql
   CREATE DATABASE school_management;
   ```

## Step 3: Start Backend Server
```bash
cd backend
npm install
node server.js
```

This will:
- Connect to MySQL
- Create all necessary tables
- Initialize the database structure

## Step 4: Populate Sample Data
In a new terminal window:
```bash
cd backend
node scripts/populate-sample-data.js
```

This will create:
- 📊 **6 Teachers** (John Smith, Sarah Johnson, etc.)
- 🏫 **8 Classes** (Grade 9A, 9B, 10A, 10B, 11A, 11B, 12A, 12B)
- 👨‍🎓 **10 Students** randomly assigned to classes
- 📚 **8 Subjects** (Math, English, Physics, etc.)
- 👤 **1 Admin** user for login

## Step 5: Start Frontend
```bash
cd frontend
npm install
npm run dev
```

## Step 6: View Classes Page
1. **Open browser**: Go to `http://localhost:3000`
2. **Login as Admin**:
   - Email: `admin@school.com`
   - Password: `password123`
3. **Navigate to Classes**: Admin Panel → Classes & Subjects

## What You'll See
- **Classes Tab**: List of all classes with student counts, teachers, and action buttons
- **Subjects Tab**: List of all subjects with action buttons
- **Random Assignment Button**: To assign unassigned students
- **Functional Action Buttons**:
  - ✏️ Edit (opens edit modal)
  - 👥 View Students (shows enrolled students)
  - 🗑️ Delete (removes class/subject)

## Test the Features
1. **Click "View Students"** on any class to see enrolled students
2. **Click "Edit Class"** to modify class details
3. **Click "Random Assignment"** to assign any unassigned students
4. **Switch to Subjects tab** to manage subjects

## Sample Data Created
- **Grade 9A**: ~3-4 students, Teacher: John Smith
- **Grade 9B**: ~3-4 students, Teacher: Sarah Johnson  
- **Grade 10A**: ~2-3 students, Teacher: Michael Brown
- **Grade 10B**: ~2-3 students, Teacher: Emily Davis
- **Grade 11A**: ~1-2 students, Teacher: David Wilson
- **Grade 11B**: ~1-2 students, Teacher: Lisa Anderson

All students are randomly distributed across appropriate grade levels with proper class assignments!

## Troubleshooting
- **Database connection error**: Check MySQL is running and credentials in `.env`
- **Module not found**: Run `npm install` in backend directory
- **Port already in use**: Stop any running Node.js processes
- **Empty classes**: Run the populate script again

🎉 **Your Classes page will now show real data with functional buttons!**
