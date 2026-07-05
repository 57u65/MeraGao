const Complaint = require("../models/complaint");

// Create Complaint
const createComplaint = async (req, res) => {
    try {
        const { title, category, description } = req.body;

        const complaint = await Complaint.create({
            userId: req.user._id,
            title,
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
        const User = require("../models/user");
        let query = {};

        if (req.user && req.user.role === "admin") {
            const village = req.user.village;
            const usersInVillage = await User.find({ village }).select('_id');
            const userIds = usersInVillage.map(u => u._id);
            query = { userId: { $in: userIds } };
        }

        const complaints = await Complaint.find(query)
            .populate("userId", "name mobile village")
            .sort({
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

        if (req.body.adminResponse) {
            complaint.adminResponse = req.body.adminResponse;
        }

        if (req.body.expectedResolutionDate) {
            complaint.expectedResolutionDate =
                req.body.expectedResolutionDate;
        }

        const updatedComplaint = await complaint.save();

        res.status(200).json(updatedComplaint);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            userId: req.user._id,
        });

        res.status(200).json(complaints);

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
    getMyComplaints,
};