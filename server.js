import express from "express";
import "dotenv/config";
import cors from "cors";
import connectDB from "./configs/db.js";
import userRouter from "./routes/userRoutes.js";
import ownerRouter from "./routes/ownerRoutes.js";
import bookingRouter from "./routes/bookingRoutes.js";

//Initialize Express App
const app = express();

//Connect Database
await connectDB();

//agSEeJxI0zxk99H1
//middleware
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  try {
    res.status(200).send("Server is running");
  } catch (error) {
    console.error(error);
    res.status(500).send("Server couldn't run");
  }
});
app.use("/api/user", userRouter);
app.use("/api/owner", ownerRouter);
app.use("/api/bookings", bookingRouter);
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
