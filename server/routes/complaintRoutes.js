const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const {
    createComplaint,
    getComplaints,
    updateComplaintStatus,
    getMyComplaints,
} = require("../controllers/complaintController");

router.post("/", protect, createComplaint);

// router.get("/", protect, getComplaints);
router.get("/", protect, admin, getComplaints);

router.get("/my", protect, getMyComplaints);

// router.put("/:id", protect, updateComplaintStatus);
router.put("/:id", protect, admin, updateComplaintStatus);


module.exports = router;