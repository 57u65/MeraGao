const User = require("../models/user");
const Complaint = require("../models/complaint");
const Notice = require("../models/notice");
const Scheme = require("../models/scheme");

const getDashboardStats = async (req, res) => {
    try {
        let totalUsers = 0;
        let totalComplaints = 0;
        let pendingComplaints = 0;
        let resolvedComplaints = 0;
        let totalNotices = 0;
        let totalSchemes = 0;

        if (req.user && req.user.role === "superadmin") {
            totalUsers = await User.countDocuments();
            totalComplaints = await Complaint.countDocuments();
            pendingComplaints = await Complaint.countDocuments({ status: "Pending" });
            resolvedComplaints = await Complaint.countDocuments({ status: "Resolved" });
            totalNotices = await Notice.countDocuments();
            totalSchemes = await Scheme.countDocuments();
        } else if (req.user && req.user.role === "admin") {
            const village = req.user.village;
            totalUsers = await User.countDocuments({ village });

            const usersInVillage = await User.find({ village }).select('_id');
            const userIds = usersInVillage.map(u => u._id);

            totalComplaints = await Complaint.countDocuments({ userId: { $in: userIds } });
            pendingComplaints = await Complaint.countDocuments({ userId: { $in: userIds }, status: "Pending" });
            resolvedComplaints = await Complaint.countDocuments({ userId: { $in: userIds }, status: "Resolved" });

            const villageAdmins = await User.find({ village, role: "admin" }).select('_id');
            const adminIds = villageAdmins.map(a => a._id);
            totalNotices = await Notice.countDocuments({ createdBy: { $in: adminIds } });
            totalSchemes = await Scheme.countDocuments();
        } else {
            const village = req.user?.village || "";
            totalUsers = await User.countDocuments({ village });
            totalComplaints = await Complaint.countDocuments({ userId: req.user?._id });
            pendingComplaints = await Complaint.countDocuments({ userId: req.user?._id, status: "Pending" });
            resolvedComplaints = await Complaint.countDocuments({ userId: req.user?._id, status: "Resolved" });
            
            const villageAdmins = await User.find({ village, role: "admin" }).select('_id');
            const adminIds = villageAdmins.map(a => a._id);
            totalNotices = await Notice.countDocuments({ createdBy: { $in: adminIds } });
            totalSchemes = await Scheme.countDocuments();
        }

        res.status(200).json({
            totalUsers,
            totalComplaints,
            pendingComplaints,
            resolvedComplaints,
            totalNotices,
            totalSchemes,
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    getDashboardStats,
};