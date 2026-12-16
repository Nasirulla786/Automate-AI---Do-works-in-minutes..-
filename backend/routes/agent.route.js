
import express from "express";
import isAuthenticated from "../middleware/isAuth.js";
import CreateAgent from "../../frontend/src/pages/CreateAgent";
import { deleteAgent, getAgentByID, getAllAgents } from "../controllers/agent.controller";



const agentRouter = express.Router();

agentRouter.post("/create-agent" , isAuthenticated , CreateAgent)
agentRouter.get("/get-all-agents" , isAuthenticated , getAllAgents)
agentRouter.get("/get-agent" , isAuthenticated , getAgentByID)
agentRouter.delete("/delete-agent" , isAuthenticated , deleteAgent)


export default agentRouter
