const mongoose = require('mongoose');
require('dotenv').config({path: './config/config.env'});
const User = require('./models/User');
const AllowedStudent = require('./models/AllowedStudent');

async function normalize() {
  try {
    const uri = process.env.DB_LOCAL_URI || 'mongodb://localhost:27017/mini-ecommerce';
    console.log(`Connecting to ${uri}...`);
    await mongoose.connect(uri);
    console.log('Connected to MongoDB');

    // Normalize AllowedStudent collection
    const allowedStudents = await AllowedStudent.find({});
    console.log(`Found ${allowedStudents.length} allowed students.`);
    for (const student of allowedStudents) {
      if (student.collegeEmail) {
        const normalizedEmail = student.collegeEmail.trim().toLowerCase();
        if (student.collegeEmail !== normalizedEmail) {
          console.log(`Updating AllowedStudent: ${student.collegeEmail} -> ${normalizedEmail}`);
          student.collegeEmail = normalizedEmail;
          await student.save();
        }
      }
    }

    // Normalize User collection
    const users = await User.find({});
    console.log(`Found ${users.length} users.`);
    for (const user of users) {
      if (user.collegeEmail) {
        const normalizedEmail = user.collegeEmail.trim().toLowerCase();
        if (user.collegeEmail !== normalizedEmail) {
          console.log(`Updating User: ${user.collegeEmail} -> ${normalizedEmail}`);
          user.collegeEmail = normalizedEmail;
          await user.save();
        }
      }
    }

    console.log('Normalization complete.');
    process.exit(0);
  } catch (error) {
    console.error('Normalization failed:', error);
    process.exit(1);
  }
}

normalize();
