const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");



const registerUser = async (req, res) => {
    try {
        const { name, mobile, password, village } = req.body;

        if (!name || !mobile || !password) {
            return res.status(400).json({
                message: "Please fill all fields",
            });
        }

        const userExists = await User.findOne({ mobile });

        if (userExists) {
            return res.status(400).json({
                message: "User already exists",
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            mobile,
            password: hashedPassword,
            village: village || "",
        });

        res.status(201).json({
            message: "User Registered Successfully",
            user,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const generateToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        {
            expiresIn: "30d",
        }
    );
};


const loginUser = async (req, res) => {
    try {
        const { mobile, password } = req.body;

        const user = await User.findOne({ mobile });

        if (!user) {
            return res.status(400).json({
                message: "User not found",
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid credentials",
            });
        }

        res.status(200).json({
            _id: user._id,
            name: user.name,
            mobile: user.mobile,
            role: user.role,
            village: user.village || "",
            profilePic: user.profilePic || "",
            token: generateToken(user._id),
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getProfile = async (req, res) => {
    res.status(200).json(req.user);
};

const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        const { name, village } = req.body;

        if (name) user.name = name;
        if (village !== undefined) user.village = village;

        if (req.file) {
            // Save upload path with normal slashes
            user.profilePic = req.file.path.replace(/\\/g, "/");
        }

        await user.save();

        res.status(200).json({
            _id: user._id,
            name: user.name,
            mobile: user.mobile,
            role: user.role,
            village: user.village || "",
            profilePic: user.profilePic || "",
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.find({}, "-password").sort({ createdAt: -1 });
        res.status(200).json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateUserRole = async (req, res) => {
    try {
        const { role, village } = req.body;
        const targetUser = await User.findById(req.params.id);

        if (!targetUser) {
            return res.status(404).json({ message: "User not found" });
        }

        if (role !== undefined) targetUser.role = role;
        if (village !== undefined) targetUser.village = village;

        await targetUser.save();

        res.status(200).json({
            _id: targetUser._id,
            name: targetUser.name,
            mobile: targetUser.mobile,
            role: targetUser.role,
            village: targetUser.village || "",
            profilePic: targetUser.profilePic || ""
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    getUsers,
    updateUserRole,
};