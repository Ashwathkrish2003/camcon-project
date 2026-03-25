const mongoose = require('mongoose');
require('dotenv').config({path: './config/config.env'});
const fs = require('fs');
const User = require('./models/User');
const AllowedStudent = require('./models/AllowedStudent');

async function run() {
  await mongoose.connect(process.env.DB_LOCAL_URI || 'mongodb://localhost:27017/mini-ecommerce');
  const users = await User.find({}, 'collegeEmail');
  const allowed = await AllowedStudent.find({}, 'collegeEmail');
  fs.writeFileSync('db_output.txt', JSON.stringify({users, allowed}, null, 2));
  process.exit();
}
run();
