
const mongoose = require("mongoose");

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (typeof uri !== "string" || !uri.trim()) {
    console.error("MongoDB connection failed: MONGODB_URI is not configured.");
    process.exit(1);
    return;
  }

  try {
    await mongoose.connect(uri);

    console.log("MongoDB Atlas connected successfully!");
  } catch (error) {
    console.error("MongoDB connection failed. Check the configured connection string and database availability.");
    process.exit(1);
  }
};

module.exports = connectDB;
