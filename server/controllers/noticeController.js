const Notice = require("../models/notice");

const createNotice = async (req, res) => {
    try {
        const { title, description } = req.body;

        const notice = await Notice.create({
            title,
            description,
            createdBy: req.user._id,

            file: req.file
                ? req.file.path
                : "",
        });

        res.status(201).json(notice);

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};
const getNotices = async (req, res) => {
    try {
        const User = require("../models/user");
        let query = {};

        if (req.user && req.user.role !== "superadmin") {
            const village = req.user.village || "";
            const eligibleUsers = await User.find({
                $or: [
                    { role: "superadmin" },
                    { village: village, role: "admin" }
                ]
            }).select('_id');
            const eligibleUserIds = eligibleUsers.map(u => u._id);
            query = { createdBy: { $in: eligibleUserIds } };
        }

        const notices = await Notice.find(query)
            .populate("createdBy", "name role village")
            .sort({
                createdAt: -1,
            });

        res.status(200).json(notices);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

const deleteNotice = async (req, res) => {
    try {
        const notice = await Notice.findById(req.params.id);

        if (!notice) {
            return res.status(404).json({
                message: "Notice not found",
            });
        }

        await notice.deleteOne();

        res.status(200).json({
            message: "Notice deleted successfully",
        });

    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    createNotice,
    getNotices,
    deleteNotice,
};