const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/meragaon");
    console.log("Connected to MongoDB...");

    // Clear existing users
    await User.deleteMany({});
    console.log("Cleared existing users.");

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password", salt);

    const users = [
      {
        name: "राम सिंह (Ram Singh)",
        mobile: "1234567890",
        password: hashedPassword,
        role: "user",
        village: "Dhuriya Imiliya"
      },
      {
        name: "प्रशासनिक अधिकारी (Admin)",
        mobile: "9876543210",
        password: hashedPassword,
        role: "admin",
        village: "Dhuriya Imiliya"
      },
      {
        name: "मुख्य व्यवस्थापक (Super Admin)",
        mobile: "9999999999",
        password: hashedPassword,
        role: "superadmin",
        village: "Dhuriya Imiliya"
      }
    ];

    await User.insertMany(users);
    console.log("Users seeded successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding users:", error);
    process.exit(1);
  }
};

seed();
