require('dotenv').config();
const mongoose = require('mongoose');

// Import all models to create collections
const Student = require('./backend/models/Student');
const Parent = require('./backend/models/Parent');
const { AttendanceDetail, OverallAttendance } = require('./backend/models/Attendance');
const { Marks, SemesterGPA } = require('./backend/models/Marks');
const Fee = require('./backend/models/Fee');
const Notification = require('./backend/models/Notification');
const Contact = require('./backend/models/Contact');

async function createDatabase() {
  try {
    console.log('Creating database and collections in MongoDB Atlas...');
    console.log('Connection string:', process.env.MONGODB_URI.replace(/:([^:@]+)@/, ':***@'));
    
    // Connect to Atlas
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000
    });
    
    console.log('✅ Connected to MongoDB Atlas!');
    
    // Create collections by ensuring indexes
    console.log('Creating collections...');
    
    const models = [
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
    
    for (const { name, model } of models) {
      try {
        // Create collection by creating an index (this ensures the collection exists)
        await model.createIndexes();
        console.log(`✅ Created/verified collection: ${name}`);
      } catch (error) {
        if (error.code === 26) { // Namespace doesn't exist
          console.log(`📁 Creating collection: ${name}`);
          await model.createIndexes();
        } else {
          console.log(`⚠️  Collection ${name} may already exist:`, error.message);
        }
      }
    }
    
    // List all collections to verify
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    console.log('\n📋 Collections in database:');
    collections.forEach(collection => {
      console.log(`  - ${collection.name}`);
    });
    
    await mongoose.disconnect();
    console.log('\n✅ Database setup completed successfully!');
    
  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  }
}

createDatabase();
