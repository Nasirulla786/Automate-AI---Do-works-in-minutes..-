import express from "express";
import isAuthenticated from "../middleware/isAuth.js";
import { Chat } from "../controllers/chat.controller.js";

const chatRouter = express.Router();

chatRouter.post("/", isAuthenticated, Chat);

export default chatRouter;
