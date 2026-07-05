const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const upload = require("../middleware/uploadMiddleware");

const {
    createNotice,
    getNotices,
    deleteNotice,
} = require("../controllers/noticeController");

// Authenticated Notices
router.get("/", protect, getNotices);

// Admin / SuperAdmin
router.post(
    "/",
    protect,
    admin,
    upload.single("file"),
    createNotice
);

router.delete(
    "/:id",
    protect,
    admin,
    deleteNotice
);

module.exports = router;