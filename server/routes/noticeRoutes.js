const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
    createNotice,
    getNotices,
    deleteNotice,
} = require("../controllers/noticeController");

router.post("/", protect, createNotice);
router.get("/", getNotices);
router.delete("/:id", protect, deleteNotice);

router.post("/", protect, admin, createNotice);
router.delete("/:id", protect, admin, deleteNotice);
router.get("/", getNotices);

module.exports = router;