const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const noticeRoutes = require("./routes/noticeRoutes");
const complaintRoutes = require("./routes/complaintRoutes");
const directoryRoutes = require("./routes/directoryRoutes");
const emergencyRoutes = require("./routes/emergencyRoutes");
const schemeRoutes = require("./routes/schemeRoutes");
const weatherRoutes = require("./routes/weatherRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const cropDiagnosisRoutes = require("./routes/cropDiagnosisRoutes");
const testGeminiRoutes = require("./routes/testGeminiRoutes");

console.log(
    "SERVER KEY =>",
    process.env.GEMINI_API_KEY
);

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Static Folder for Uploaded Files
app.use(
    "/uploads",
    express.static(
        path.join(__dirname, "uploads")
    )
);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/notices", noticeRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/directory", directoryRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/schemes", schemeRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/krishi", cropDiagnosisRoutes);



app.get("/", (req, res) => {
    res.send("MeraGaon API Running Successfully...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server Running on Port ${PORT}`);
});