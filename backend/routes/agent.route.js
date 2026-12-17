
import express from "express";
import isAuthenticated from "../middleware/isAuth.js";

import { createAgent, deleteAgent, getAgentByID, getAllAgents } from "../controllers/agent.controller.js";
import { agentChat } from "../controllers/chat.controller.js";



const agentRouter = express.Router();

agentRouter.post("/create-agent" , isAuthenticated , createAgent)
agentRouter.get("/get-all-agents" , isAuthenticated , getAllAgents)
agentRouter.get("/get-agent/:id" , isAuthenticated , getAgentByID)
agentRouter.delete("/delete-agent/:id" , isAuthenticated , deleteAgent)
agentRouter.post("/agent-route" , isAuthenticated , agentChat)


export default agentRouter
