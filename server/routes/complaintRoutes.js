const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
    createComplaint,
    getComplaints,
    updateComplaintStatus,
} = require("../controllers/complaintController");

router.post("/", protect, createComplaint);
router.get("/", protect, getComplaints);

router.put("/:id", protect, updateComplaintStatus);


module.exports = router;