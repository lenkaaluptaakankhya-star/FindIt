

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const itemRoutes = require("./routes/itemRoutes");
const app = express();

// Middleware
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://find-it-gamma-ten.vercel.app"
  ]
}));
app.use(express.json());
app.use("/api/items", itemRoutes);
// Test route
app.get("/api/test", (req, res) => {
  res.send("API routes are working!");
});
app.get("/", (req, res) => {
  res.send("Welcome to FindIt - Backend is running!");
});

// Start server after database connection
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`FindIt server running on port ${PORT}`);
  });
};

startServer();
