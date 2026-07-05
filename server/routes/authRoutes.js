const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getProfile,
    updateProfile,
    getUsers,
    updateUserRole,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");
const { superadmin } = require("../middleware/adminMiddleware");
const uploadProfilePic = require("../middleware/profileUploadMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, uploadProfilePic.single("profilePic"), updateProfile);

// Superadmin management endpoints
router.get("/users", protect, superadmin, getUsers);
router.put("/users/:id/role", protect, superadmin, updateUserRole);

module.exports = router;