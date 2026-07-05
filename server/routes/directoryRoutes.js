const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
    addContact,
    getContacts,
} = require("../controllers/DirectoryController");

router.post("/", protect, admin, addContact);
router.get("/", getContacts);

module.exports = router;