
import express from "express";
import isAuthenticated from "../middleware/isAuth.js";

import { createAgent, deleteAgent, getAgentByID, getAllAgents } from "../controllers/agent.controller.js";



const agentRouter = express.Router();

agentRouter.post("/create-agent" , isAuthenticated , createAgent)
agentRouter.get("/get-all-agents" , isAuthenticated , getAllAgents)
agentRouter.get("/get-agent/:id" , isAuthenticated , getAgentByID)
agentRouter.delete("/delete-agent/:id" , isAuthenticated , deleteAgent)


export default agentRouter
