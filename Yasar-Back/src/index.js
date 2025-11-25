import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/tasks.js";

// Error Middleware
import { notFound, errorHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();

// Body 
app.use(express.json());

// CORS Setup
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Ensure Mongo URI Exists
if (!process.env.MONGO_URI) {
  console.error(" ERROR: MONGO_URI missing in .env file");
  process.exit(1);
}

// Connect Database
connectDB();


app.use("/api/auth", authRoutes);


app.use("/api/tasks", taskRoutes);

// Test Route
app.get("/", (req, res) => {
  res.json({ msg: "Yasar backend is running successfully" });
});

// Error Middleware (Keep at Bottom)
app.use(notFound);
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5550;
app.listen(PORT, () => {
  console.log(` Server running at http://localhost:${PORT}`);
});
