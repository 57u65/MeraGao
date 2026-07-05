const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
    addEmergencyContact,
    getEmergencyContacts,
} = require("../controllers/EmergencyController");

router.post("/", protect, admin, addEmergencyContact);
router.get("/", getEmergencyContacts);

module.exports = router;