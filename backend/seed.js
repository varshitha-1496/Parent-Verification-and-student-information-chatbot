require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');
const Parent = require('./models/Parent');
const { AttendanceDetail, OverallAttendance } = require('./models/Attendance');
const { Marks, SemesterGPA } = require('./models/Marks');
const Fee = require('./models/Fee');
const Notification = require('./models/Notification');
const Contact = require('./models/Contact');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/parent-verification';

async function seed() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  await Student.deleteMany({});
  await Parent.deleteMany({});
  await AttendanceDetail.deleteMany({});
  await OverallAttendance.deleteMany({});
  await Marks.deleteMany({});
  await SemesterGPA.deleteMany({});
  await Fee.deleteMany({});
  await Notification.deleteMany({});
  await Contact.deleteMany({});

  const student1 = await Student.create({
    registrationNumber: 'REG2024001',
    name: 'Rahul Kumar',
    program: 'B.Tech',
    branch: 'CSE',
    semester: 3,
    year: 2,
    currentCGPA: 8.1,
    backlogs: 0,
    repeatedSubjects: [],
    incompleteCourses: []
  });

  const student2 = await Student.create({
    registrationNumber: 'REG2024002',
    name: 'Priya Sharma',
    program: 'B.Tech',
    branch: 'ECE',
    semester: 2,
    year: 1,
    currentCGPA: 7.5,
    backlogs: 1,
    repeatedSubjects: ['Mathematics II'],
    incompleteCourses: []
  });

  const student3 = await Student.create({
    registrationNumber: '231FA04A77',
    name: 'Varshitha Reddy',
    program: 'B.Tech',
    branch: 'CSE',
    semester: 4,
    year: 2,
    currentCGPA: 8.5,
    backlogs: 0,
    repeatedSubjects: [],
    incompleteCourses: []
  });

  const student4 = await Student.create({
    registrationNumber: '231FA04A12',
    name: 'Sai Kiran',
    program: 'B.Tech',
    branch: 'ECE',
    semester: 3,
    year: 2,
    currentCGPA: 7.8,
    backlogs: 2,
    repeatedSubjects: ['Analog Circuits', 'Signal Processing'],
    incompleteCourses: ['VLSI Design']
  });

  const student5 = await Student.create({
    registrationNumber: '231FA04A45',
    name: 'Anjali Patel',
    program: 'B.Tech',
    branch: 'MECH',
    semester: 5,
    year: 3,
    currentCGPA: 8.9,
    backlogs: 0,
    repeatedSubjects: [],
    incompleteCourses: []
  });

  const student6 = await Student.create({
    registrationNumber: '231FA04A88',
    name: 'Karthik Rao',
    program: 'B.Tech',
    branch: 'CSE',
    semester: 6,
    year: 4,
    currentCGPA: 7.2,
    backlogs: 1,
    repeatedSubjects: ['Machine Learning'],
    incompleteCourses: ['Deep Learning']
  });

  const student7 = await Student.create({
    registrationNumber: '231FA04A33',
    name: 'Swetha Nair',
    program: 'B.Tech',
    branch: 'EEE',
    semester: 2,
    year: 1,
    currentCGPA: 9.1,
    backlogs: 0,
    repeatedSubjects: [],
    incompleteCourses: []
  });

  const student8 = await Student.create({
    registrationNumber: '231FA04A66',
    name: 'Mohammed Ali',
    program: 'B.Tech',
    branch: 'IT',
    semester: 4,
    year: 2,
    currentCGPA: 6.8,
    backlogs: 3,
    repeatedSubjects: ['Data Structures', 'Algorithms', 'Web Development'],
    incompleteCourses: ['Cloud Computing']
  });

  await Parent.create([
    { studentId: student1._id, name: 'Mr. Kumar', phone: '9876543210', email: 'kumar@example.com', relation: 'Father' },
    { studentId: student2._id, name: 'Mrs. Sharma', phone: '9876543211', email: 'sharma@example.com', relation: 'Mother' },
    { studentId: student3._id, name: 'Mr. Reddy', phone: '9392534357', email: 'reddy@example.com', relation: 'Father' },
    { studentId: student4._id, name: 'Mr. Kiran', phone: '9876543212', email: 'kiran@example.com', relation: 'Father' },
    { studentId: student5._id, name: 'Mrs. Patel', phone: '9876543213', email: 'patel@example.com', relation: 'Mother' },
    { studentId: student6._id, name: 'Mr. Rao', phone: '9876543214', email: 'rao@example.com', relation: 'Father' },
    { studentId: student7._id, name: 'Mrs. Nair', phone: '9876543215', email: 'nair@example.com', relation: 'Mother' },
    { studentId: student8._id, name: 'Mr. Ali', phone: '9876543216', email: 'ali@example.com', relation: 'Father' }
  ]);

  const subjects1 = [
    { code: 'CS301', name: 'Data Structures' },
    { code: 'CS302', name: 'Discrete Mathematics' },
    { code: 'CS303', name: 'Digital Logic' }
  ];
  for (const s of subjects1) {
    const total = 40, attended = 32;
    await AttendanceDetail.create({
      studentId: student1._id,
      semester: 3,
      subjectCode: s.code,
      subjectName: s.name,
      totalClasses: total,
      attended,
      percentage: Math.round((attended / total) * 100)
    });
  }
  await OverallAttendance.create({
    studentId: student1._id,
    semester: 3,
    overallPercentage: 82,
    totalSubjects: 3,
    lowAttendanceSubjects: []
  });

  await AttendanceDetail.create({
    studentId: student2._id,
    semester: 2,
    subjectCode: 'EC201',
    subjectName: 'Signals and Systems',
    totalClasses: 30,
    attended: 20,
    percentage: 67
  });
  await OverallAttendance.create({
    studentId: student2._id,
    semester: 2,
    overallPercentage: 72,
    totalSubjects: 1,
    lowAttendanceSubjects: ['Signals and Systems']
  });

  // Attendance for student4
  const subjects4 = [
    { code: 'EC301', name: 'Analog Circuits' },
    { code: 'EC302', name: 'Signal Processing' },
    { code: 'EC303', name: 'VLSI Design' }
  ];
  for (const s of subjects4) {
    const total = 40, attended = 28;
    await AttendanceDetail.create({
      studentId: student4._id,
      semester: 3,
      subjectCode: s.code,
      subjectName: s.name,
      totalClasses: total,
      attended,
      percentage: Math.round((attended / total) * 100)
    });
  }
  await OverallAttendance.create({
    studentId: student4._id,
    semester: 3,
    overallPercentage: 70,
    totalSubjects: 3,
    lowAttendanceSubjects: ['Analog Circuits']
  });

  // Attendance for student5
  const subjects5 = [
    { code: 'ME501', name: 'Thermodynamics' },
    { code: 'ME502', name: 'Fluid Mechanics' },
    { code: 'ME503', name: 'Machine Design' }
  ];
  for (const s of subjects5) {
    const total = 40, attended = 38;
    await AttendanceDetail.create({
      studentId: student5._id,
      semester: 5,
      subjectCode: s.code,
      subjectName: s.name,
      totalClasses: total,
      attended,
      percentage: Math.round((attended / total) * 100)
    });
  }
  await OverallAttendance.create({
    studentId: student5._id,
    semester: 5,
    overallPercentage: 95,
    totalSubjects: 3,
    lowAttendanceSubjects: []
  });

  // Attendance for student6
  const subjects6 = [
    { code: 'CS601', name: 'Machine Learning' },
    { code: 'CS602', name: 'Deep Learning' },
    { code: 'CS603', name: 'Cloud Computing' }
  ];
  for (const s of subjects6) {
    const total = 40, attended = 30;
    await AttendanceDetail.create({
      studentId: student6._id,
      semester: 6,
      subjectCode: s.code,
      subjectName: s.name,
      totalClasses: total,
      attended,
      percentage: Math.round((attended / total) * 100)
    });
  }
  await OverallAttendance.create({
    studentId: student6._id,
    semester: 6,
    overallPercentage: 75,
    totalSubjects: 3,
    lowAttendanceSubjects: ['Deep Learning']
  });

  // Attendance for student7
  const subjects7 = [
    { code: 'EE201', name: 'Electrical Circuits' },
    { code: 'EE202', name: 'Electromagnetics' },
    { code: 'EE203', name: 'Power Systems' }
  ];
  for (const s of subjects7) {
    const total = 40, attended = 39;
    await AttendanceDetail.create({
      studentId: student7._id,
      semester: 2,
      subjectCode: s.code,
      subjectName: s.name,
      totalClasses: total,
      attended,
      percentage: Math.round((attended / total) * 100)
    });
  }
  await OverallAttendance.create({
    studentId: student7._id,
    semester: 2,
    overallPercentage: 98,
    totalSubjects: 3,
    lowAttendanceSubjects: []
  });

  // Attendance for student8
  const subjects8 = [
    { code: 'IT401', name: 'Data Structures' },
    { code: 'IT402', name: 'Algorithms' },
    { code: 'IT403', name: 'Web Development' }
  ];
  for (const s of subjects8) {
    const total = 40, attended = 25;
    await AttendanceDetail.create({
      studentId: student8._id,
      semester: 4,
      subjectCode: s.code,
      subjectName: s.name,
      totalClasses: total,
      attended,
      percentage: Math.round((attended / total) * 100)
    });
  }
  await OverallAttendance.create({
    studentId: student8._id,
    semester: 4,
    overallPercentage: 62,
    totalSubjects: 3,
    lowAttendanceSubjects: ['Data Structures', 'Algorithms']
  });
  const subjects3 = [
    { code: 'CS401', name: 'Operating Systems' },
    { code: 'CS402', name: 'Database Management' },
    { code: 'CS403', name: 'Computer Networks' }
  ];
  for (const s of subjects3) {
    const total = 40, attended = 35;
    await AttendanceDetail.create({
      studentId: student3._id,
      semester: 4,
      subjectCode: s.code,
      subjectName: s.name,
      totalClasses: total,
      attended,
      percentage: Math.round((attended / total) * 100)
    });
  }
  await OverallAttendance.create({
    studentId: student3._id,
    semester: 4,
    overallPercentage: 88,
    totalSubjects: 3,
    lowAttendanceSubjects: []
  });

  await Marks.create([
    { studentId: student1._id, semester: 3, subjectCode: 'CS301', subjectName: 'Data Structures', marks: 85, maxMarks: 100, grade: 'A' },
    { studentId: student1._id, semester: 3, subjectCode: 'CS302', subjectName: 'Discrete Mathematics', marks: 78, maxMarks: 100, grade: 'B+' },
    { studentId: student1._id, semester: 3, subjectCode: 'CS303', subjectName: 'Digital Logic', marks: 82, maxMarks: 100, grade: 'A' },
    { studentId: student2._id, semester: 2, subjectCode: 'EC201', subjectName: 'Signals and Systems', marks: 65, maxMarks: 100, grade: 'B' },
    { studentId: student3._id, semester: 4, subjectCode: 'CS401', subjectName: 'Operating Systems', marks: 90, maxMarks: 100, grade: 'A+' },
    { studentId: student3._id, semester: 4, subjectCode: 'CS402', subjectName: 'Database Management', marks: 88, maxMarks: 100, grade: 'A' },
    { studentId: student3._id, semester: 4, subjectCode: 'CS403', subjectName: 'Computer Networks', marks: 85, maxMarks: 100, grade: 'A' },
    { studentId: student4._id, semester: 3, subjectCode: 'EC301', subjectName: 'Analog Circuits', marks: 72, maxMarks: 100, grade: 'B' },
    { studentId: student4._id, semester: 3, subjectCode: 'EC302', subjectName: 'Signal Processing', marks: 68, maxMarks: 100, grade: 'C+' },
    { studentId: student4._id, semester: 3, subjectCode: 'EC303', subjectName: 'VLSI Design', marks: 75, maxMarks: 100, grade: 'B+' },
    { studentId: student5._id, semester: 5, subjectCode: 'ME501', subjectName: 'Thermodynamics', marks: 92, maxMarks: 100, grade: 'A+' },
    { studentId: student5._id, semester: 5, subjectCode: 'ME502', subjectName: 'Fluid Mechanics', marks: 89, maxMarks: 100, grade: 'A' },
    { studentId: student5._id, semester: 5, subjectCode: 'ME503', subjectName: 'Machine Design', marks: 87, maxMarks: 100, grade: 'A' },
    { studentId: student6._id, semester: 6, subjectCode: 'CS601', subjectName: 'Machine Learning', marks: 70, maxMarks: 100, grade: 'B' },
    { studentId: student6._id, semester: 6, subjectCode: 'CS602', subjectName: 'Deep Learning', marks: 65, maxMarks: 100, grade: 'C+' },
    { studentId: student6._id, semester: 6, subjectCode: 'CS603', subjectName: 'Cloud Computing', marks: 75, maxMarks: 100, grade: 'B+' },
    { studentId: student7._id, semester: 2, subjectCode: 'EE201', subjectName: 'Electrical Circuits', marks: 95, maxMarks: 100, grade: 'A+' },
    { studentId: student7._id, semester: 2, subjectCode: 'EE202', subjectName: 'Electromagnetics', marks: 93, maxMarks: 100, grade: 'A+' },
    { studentId: student7._id, semester: 2, subjectCode: 'EE203', subjectName: 'Power Systems', marks: 91, maxMarks: 100, grade: 'A+' },
    { studentId: student8._id, semester: 4, subjectCode: 'IT401', subjectName: 'Data Structures', marks: 55, maxMarks: 100, grade: 'C' },
    { studentId: student8._id, semester: 4, subjectCode: 'IT402', subjectName: 'Algorithms', marks: 58, maxMarks: 100, grade: 'C+' },
    { studentId: student8._id, semester: 4, subjectCode: 'IT403', subjectName: 'Web Development', marks: 62, maxMarks: 100, grade: 'C+' }
  ]);

  await SemesterGPA.create([
    { studentId: student1._id, semester: 1, sgpa: 7.8, cgpa: 7.8 },
    { studentId: student1._id, semester: 2, sgpa: 8.2, cgpa: 8.0 },
    { studentId: student1._id, semester: 3, sgpa: 8.5, cgpa: 8.1 },
    { studentId: student2._id, semester: 1, sgpa: 7.2, cgpa: 7.2 },
    { studentId: student2._id, semester: 2, sgpa: 7.5, cgpa: 7.5 },
    { studentId: student3._id, semester: 1, sgpa: 8.0, cgpa: 8.0 },
    { studentId: student3._id, semester: 2, sgpa: 8.2, cgpa: 8.1 },
    { studentId: student3._id, semester: 3, sgpa: 8.5, cgpa: 8.3 },
    { studentId: student3._id, semester: 4, sgpa: 8.8, cgpa: 8.5 },
    { studentId: student4._id, semester: 1, sgpa: 7.5, cgpa: 7.5 },
    { studentId: student4._id, semester: 2, sgpa: 7.8, cgpa: 7.6 },
    { studentId: student4._id, semester: 3, sgpa: 7.2, cgpa: 7.8 },
    { studentId: student5._id, semester: 1, sgpa: 8.5, cgpa: 8.5 },
    { studentId: student5._id, semester: 2, sgpa: 8.7, cgpa: 8.6 },
    { studentId: student5._id, semester: 3, sgpa: 8.9, cgpa: 8.7 },
    { studentId: student5._id, semester: 4, sgpa: 9.0, cgpa: 8.8 },
    { studentId: student5._id, semester: 5, sgpa: 9.2, cgpa: 8.9 },
    { studentId: student6._id, semester: 1, sgpa: 7.0, cgpa: 7.0 },
    { studentId: student6._id, semester: 2, sgpa: 7.2, cgpa: 7.1 },
    { studentId: student6._id, semester: 3, sgpa: 7.5, cgpa: 7.2 },
    { studentId: student6._id, semester: 4, sgpa: 7.3, cgpa: 7.2 },
    { studentId: student6._id, semester: 5, sgpa: 7.1, cgpa: 7.2 },
    { studentId: student6._id, semester: 6, sgpa: 7.0, cgpa: 7.2 },
    { studentId: student7._id, semester: 1, sgpa: 9.0, cgpa: 9.0 },
    { studentId: student7._id, semester: 2, sgpa: 9.2, cgpa: 9.1 },
    { studentId: student8._id, semester: 1, sgpa: 6.5, cgpa: 6.5 },
    { studentId: student8._id, semester: 2, sgpa: 6.8, cgpa: 6.6 },
    { studentId: student8._id, semester: 3, sgpa: 6.7, cgpa: 6.7 },
    { studentId: student8._id, semester: 4, sgpa: 6.8, cgpa: 6.8 }
  ]);

  await Fee.create([
    { studentId: student1._id, semester: 3, totalAmount: 75000, paidAmount: 75000, pendingAmount: 0, status: 'paid', lastPaymentDate: new Date() },
    { studentId: student2._id, semester: 2, totalAmount: 72000, paidAmount: 60000, pendingAmount: 12000, status: 'partial', scholarshipApplied: false },
    { studentId: student3._id, semester: 4, totalAmount: 78000, paidAmount: 78000, pendingAmount: 0, status: 'paid', lastPaymentDate: new Date() },
    { studentId: student4._id, semester: 3, totalAmount: 73000, paidAmount: 50000, pendingAmount: 23000, status: 'partial', scholarshipApplied: true },
    { studentId: student5._id, semester: 5, totalAmount: 80000, paidAmount: 80000, pendingAmount: 0, status: 'paid', lastPaymentDate: new Date() },
    { studentId: student6._id, semester: 6, totalAmount: 85000, paidAmount: 40000, pendingAmount: 45000, status: 'partial', scholarshipApplied: false },
    { studentId: student7._id, semester: 2, totalAmount: 70000, paidAmount: 70000, pendingAmount: 0, status: 'paid', lastPaymentDate: new Date() },
    { studentId: student8._id, semester: 4, totalAmount: 75000, paidAmount: 30000, pendingAmount: 45000, status: 'partial', scholarshipApplied: true }
  ]);

  await Notification.create([
    { studentId: student1._id, type: 'exam', title: 'Mid-term exams – Semester 3', description: 'Schedule published', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
    { type: 'calendar', title: 'Academic calendar update', description: 'Revised calendar for 2024-25', isForAll: true },
    { studentId: student2._id, type: 'assignment', title: 'Assignment 2 – Signals', description: 'Submit by deadline', dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) },
    { studentId: student3._id, type: 'exam', title: 'Final exams – Semester 4', description: 'Results declared', dueDate: new Date() },
    { studentId: student4._id, type: 'alert', title: 'Low attendance warning', description: 'Analog Circuits attendance below 75%', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) },
    { studentId: student5._id, type: 'achievement', title: 'Academic excellence', description: 'Top performer in Mechanical Engineering', dueDate: new Date() },
    { studentId: student6._id, type: 'fee', title: 'Fee payment reminder', description: 'Pending fee payment for Semester 6', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
    { studentId: student7._id, type: 'achievement', title: 'Perfect attendance', description: '100% attendance in all subjects', dueDate: new Date() },
    { studentId: student8._id, type: 'alert', title: 'Backlog clearance', description: 'Clear Data Structures backlog', dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000) },
    { type: 'exam', title: 'University exams', description: 'End semester exams start next month', isForAll: true },
    { type: 'holiday', title: 'Study break', description: 'Preparation leave for exams', isForAll: true }
  ]);

  await Contact.create([
    { role: 'Class Advisor', name: 'Dr. S. Mehta', designation: 'Professor', phone: '011-12345678', email: 'mehta@college.edu', department: 'CSE', isClassAdvisor: true },
    { role: 'Academic Office', name: 'Office Desk', designation: 'Front desk', phone: '011-87654321', email: 'academic@college.edu', department: 'Admin' }
  ]);

  console.log('Seed data created successfully.');
  console.log('\n=== Test Login Credentials ===');
  console.log('1. Registration = REG2024001, Phone = 9876543210 (Rahul Kumar - CSE)');
  console.log('2. Registration = REG2024002, Phone = 9876543211 (Priya Sharma - ECE)');
  console.log('3. Registration = 231FA04A77, Phone = 9392534357 (Varshitha Reddy - CSE)');
  console.log('4. Registration = 231FA04A12, Phone = 9876543212 (Sai Kiran - ECE)');
  console.log('5. Registration = 231FA04A45, Phone = 9876543213 (Anjali Patel - MECH)');
  console.log('6. Registration = 231FA04A88, Phone = 9876543214 (Karthik Rao - CSE)');
  console.log('7. Registration = 231FA04A33, Phone = 9876543215 (Swetha Nair - EEE)');
  console.log('8. Registration = 231FA04A66, Phone = 9876543216 (Mohammed Ali - IT)');
  console.log('\nTotal Students Added: 8');
  console.log('Branches: CSE(3), ECE(2), MECH(1), EEE(1), IT(1)');
  await mongoose.disconnect();
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
