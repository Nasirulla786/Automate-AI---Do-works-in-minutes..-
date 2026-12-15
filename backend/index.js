import connectDb from "./db/db.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.route.js";
dotenv.config();
const app = express();

const port = process.env.PORT || 8000;

app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);


app.use("/api/auth",authRouter)
app.listen(port, () => {
  connectDb();
  console.log("Server running at " + port);
});
