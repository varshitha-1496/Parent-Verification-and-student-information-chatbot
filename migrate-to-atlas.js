require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// Import all models
const Student = require('./backend/models/Student');
const Parent = require('./backend/models/Parent');
const { AttendanceDetail, OverallAttendance } = require('./backend/models/Attendance');
const { Marks, SemesterGPA } = require('./backend/models/Marks');
const Fee = require('./backend/models/Fee');
const Notification = require('./backend/models/Notification');
const Contact = require('./backend/models/Contact');

const LOCAL_DB = 'mongodb://localhost:27017/parent-verification';
const ATLAS_DB = process.env.MONGODB_URI;

async function migrateData() {
  try {
    console.log('Starting migration from local MongoDB to Atlas...');
    
    // Connect to local database
    await mongoose.connect(LOCAL_DB);
    console.log('Connected to local MongoDB');
    
    // Create backup directory
    const backupDir = path.join(__dirname, 'migration_backup');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir);
    }
    
    // Export all collections
    const collections = [
      { name: 'students', model: Student },
      { name: 'parents', model: Parent },
      { name: 'attendancedetails', model: AttendanceDetail },
      { name: 'overallattendances', model: OverallAttendance },
      { name: 'marks', model: Marks },
      { name: 'semestergpas', model: SemesterGPA },
      { name: 'fees', model: Fee },
      { name: 'notifications', model: Notification },
      { name: 'contacts', model: Contact }
    ];
    
    const exportedData = {};
    
    for (const collection of collections) {
      console.log(`Exporting ${collection.name}...`);
      const data = await collection.model.find({});
      exportedData[collection.name] = data;
      
      // Save to file as backup
      fs.writeFileSync(
        path.join(backupDir, `${collection.name}.json`),
        JSON.stringify(data, null, 2)
      );
      console.log(`Exported ${data.length} documents from ${collection.name}`);
    }
    
    await mongoose.disconnect();
    console.log('Disconnected from local MongoDB');
    
    // Connect to Atlas
    await mongoose.connect(ATLAS_DB);
    console.log('Connected to MongoDB Atlas');
    
    // Import data to Atlas
    for (const collection of collections) {
      console.log(`Importing ${collection.name} to Atlas...`);
      await collection.model.deleteMany({}); // Clear existing data
      await collection.model.insertMany(exportedData[collection.name]);
      console.log(`Imported ${exportedData[collection.name].length} documents to ${collection.name}`);
    }
    
    await mongoose.disconnect();
    console.log('Migration completed successfully!');
    
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrateData();
