const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
    addScheme,
    getSchemes,
    syncSchemes,
} = require("../controllers/schemeController");

router.post("/sync", protect, syncSchemes);
router.post("/", protect, admin, addScheme);
router.get("/", getSchemes);

module.exports = router;