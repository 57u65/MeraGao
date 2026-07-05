const mongoose = require("mongoose");

const emergencySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },

        designation: {
            type: String,
            required: true,
        },

        mobile: {
            type: String,
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model(
    "Emergency",
    emergencySchema
);