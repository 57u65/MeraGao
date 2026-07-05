const mongoose = require("mongoose");

const schemeSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },

        description: {
            type: String,
            required: true,
        },

        eligibility: {
            type: String,
            required: true,
        },

        documents: {
            type: String,
            required: true,
        },

        applyLink: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model(
    "Scheme",
    schemeSchema
);