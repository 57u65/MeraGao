const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/adminMiddleware");

const uploadCrop = require(
    "../middleware/cropUploadMiddleware"
);

const {
    diagnoseCrop,
    getMyDiagnoses,
    updateCropDiagnosis,
    getAllDiagnoses,
} = require(
    "../controllers/cropDiagnosisController"
);

router.post(
    "/diagnose",
    protect,
    uploadCrop.single("image"),
    diagnoseCrop
);

router.get(
    "/my",
    protect,
    getMyDiagnoses
);

router.put(
    "/:id",
    protect,
    admin,
    updateCropDiagnosis
);

router.get(
    "/",
    protect,
    admin,
    getAllDiagnoses
);

module.exports = router;
