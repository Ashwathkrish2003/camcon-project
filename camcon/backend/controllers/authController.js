const User = require("../models/User");
const AllowedStudent = require("../models/AllowedStudent");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
  try {
    const collegeEmail = req.body.collegeEmail?.trim().toLowerCase();
    const { name, password } = req.body;

    const allowed = await AllowedStudent.findOne({ collegeEmail });
    if (!allowed) {
      return res.status(403).json({ message: "You are not authorized to register" });
    }

    const existingUser = await User.findOne({ collegeEmail });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      collegeEmail,
      password: hashedPassword
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.login = async (req, res) => {
  try {
    const collegeEmail = req.body.collegeEmail?.trim().toLowerCase();
    const { password } = req.body;

    const user = await User.findOne({ collegeEmail });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      "SECRETKEY",
      { expiresIn: "1d" }
    );

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        collegeEmail: user.collegeEmail,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};