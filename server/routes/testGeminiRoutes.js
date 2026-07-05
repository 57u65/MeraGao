const express = require("express");
const router = express.Router();

const {
    testGemini,
} = require(
    "../controllers/testGeminiController"
);

router.get("/", testGemini);

module.exports = router;