const mongoose = require("mongoose");

const cropDiagnosisSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        image: {
            type: String,
            required: true,
        },

        cropName: {
            type: String,
            default: "",
        },

        disease: {
            type: String,
            default: "",
        },

        medicine: {
            type: String,
            default: "",
        },

        fertilizer: {
            type: String,
            default: "",
        },

        advice: {
            type: String,
            default: "",
        },

        status: {
            type: String,
            default: "Pending",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model(
    "CropDiagnosis",
    cropDiagnosisSchema
);