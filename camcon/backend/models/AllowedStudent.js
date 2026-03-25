const mongoose = require("mongoose");

const allowedStudentSchema = new mongoose.Schema({
  collegeEmail: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,   // auto-converts to lowercase on save
    trim: true         // auto-removes leading/trailing spaces
  }
});

module.exports = mongoose.model("AllowedStudent", allowedStudentSchema);