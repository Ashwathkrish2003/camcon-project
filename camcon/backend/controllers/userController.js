const User = require('../models/User');
const AllowedStudent = require('../models/AllowedStudent');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, "camconsecret", { expiresIn: '7d' });
};

exports.registerUser = async (req, res) => {
    const { name, password } = req.body;
    // Normalize email: trim whitespace and convert to lowercase
    const email = req.body.collegeEmail?.trim().toLowerCase();

    // Whitelist check
    const allowed = await AllowedStudent.findOne({ collegeEmail: email });

    if (!allowed) {
        return res.status(403).json({
            success: false,
            message: "Invalid email"
        });
    }

    const userExists = await User.findOne({ collegeEmail: email });

    if (userExists) {
        return res.status(400).json({
            success: false,
            message: "User already exists"
        });
    }

    const user = await User.create({
        name,
        collegeEmail: email,
        password
    });

    res.status(201).json({
        success: true,
        token: generateToken(user._id)
    });
};

exports.loginUser = async (req, res) => {
    try {
        // Normalize email: trim whitespace and convert to lowercase
        const email = req.body.collegeEmail?.trim().toLowerCase();
        const { password } = req.body;

        // Whitelist check
        const allowed = await AllowedStudent.findOne({ collegeEmail: email });
        if (!allowed) {
            return res.status(401).json({
                success: false,
                message: "Invalid email"
            });
        }

        const user = await User.findOne({ collegeEmail: email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found. Please register first."
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid password"
            });
        }

        res.json({
            success: true,
            token: generateToken(user._id),
            user: {
                name: user.name,
                collegeEmail: user.collegeEmail,
                profilePic: user.profilePic || "",
                phone: user.phone || "",
                department: user.department || "",
                year: user.year || ""
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ success: false, message: "Server error during login" });
    }
};

exports.updateUserProfile = async (req, res) => {
    try {
        const { name, phone, department, year, profilePic, email } = req.body;
        
        const user = await User.findOneAndUpdate(
            { collegeEmail: email }, 
            { name, phone, department, year, profilePic },
            { new: true, runValidators: true }
        );

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.json({
            success: true,
            user: {
                name: user.name,
                collegeEmail: user.collegeEmail,
                profilePic: user.profilePic,
                phone: user.phone,
                department: user.department,
                year: user.year
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating profile" });
    }
};

exports.toggleWishlist = async (req, res) => {
    try {
        const { email } = req.body;
        const productId = req.params.productId;

        const user = await User.findOne({ collegeEmail: email });
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const isLiked = user.wishlist.some(id => id.toString() === productId);

        if (isLiked) {
            user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
        } else {
            user.wishlist.push(productId);
        }

        await user.save();

        res.json({ success: true, wishlist: user.wishlist });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating wishlist" });
    }
};

exports.getWishlist = async (req, res) => {
    try {
        const email = req.params.email || req.query.email;
        if (!email) return res.status(400).json({ success: false, message: "Email is required" });

        const user = await User.findOne({ collegeEmail: email }).populate('wishlist');
        
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        res.json({ success: true, wishlist: user.wishlist });
    } catch (error) {
        console.error("Wishlist fetch error:", error);
        res.status(500).json({ success: false, message: "Error fetching wishlist" });
    }
};

exports.addToWishlist = async (req, res) => {
    try {
        const { email, productId } = req.body;
        const user = await User.findOne({ collegeEmail: email });
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        if (!user.wishlist.includes(productId)) {
            user.wishlist.push(productId);
            await user.save();
        }

        res.json({ success: true, message: "Added to wishlist", wishlist: user.wishlist });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error adding to wishlist" });
    }
};

exports.removeFromWishlist = async (req, res) => {
    try {
        const { email } = req.body;
        const { productId } = req.params;
        const user = await User.findOne({ collegeEmail: email });
        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
        await user.save();

        res.json({ success: true, message: "Removed from wishlist", wishlist: user.wishlist });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error removing from wishlist" });
    }
};