const Complaint = require("../models/Complaint");

// Create Complaint
const createComplaint = async (req, res) => {
    try {
        const { category, description } = req.body;

        const complaint = await Complaint.create({
            userId: req.user._id,
            category,
            description,
        });

        res.status(201).json(complaint);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find().sort({
            createdAt: -1,
        });

        res.status(200).json(complaints);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const updateComplaintStatus = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                message: "Complaint not found",
            });
        }

        complaint.status = req.body.status;

        const updatedComplaint = await complaint.save();

        res.status(200).json(updatedComplaint);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    createComplaint,
    getComplaints,
    updateComplaintStatus,
};