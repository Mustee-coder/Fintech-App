import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import walletRoutes from "./routes/walletRoute.js";

dotenv.config();

const app = express();



// Middleware (IMPORTANT ORDER)


app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

app.use(express.json());
app.use(cookieParser());



// Routes


app.use("/api", walletRoutes);

app.get("/", (req, res) => {
  res.send("Wallet API is running 🚀");
});


// 404 Handler


app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});


// DB + Server Start


const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
};

startServer();



// MongoDB error listener


mongoose.connection.on("error", (err) => {
  console.error("MongoDB runtime error:", err);
});
