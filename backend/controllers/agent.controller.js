
import AgentModel from "../models/agent.model.js";

// CREATE AGENT
export const createAgent = async (req, res) => {
  try {
    const { name, knowledgeBase, instructions, tools } = req.body;
    const userId = req.user._id;

    // Validation
    if (!name || !instructions) {
      return res.status(400).json({
        success: false,
        message: "Name and instructions are required",
      });
    }

    const agent = await AgentModel.create({
      name,
      userId,
      knowledgeBase,
      instruction:instructions,
      tools,
    });


    return res.status(201).json({
      success: true,
      message: "Agent created successfully",
      agent,
    });

  } catch (error) {
    console.error("Create Agent error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// GET ALL AGENTS (Logged-in user's agents)
export const getAllAgents = async (req, res) => {
  try {
    const userId = req.user._id;

    const agents = await AgentModel.find({ userId }).sort({
      createdAt: -1,
    });


    // console.log("this is agents",agents);
    return res.status(200).json({
      success: true,
      message: "Agents fetched successfully",
      totalAgents: agents.length,
      agents,
    });

  } catch (error) {
    console.error("Get All Agents error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// GET AGENT BY ID
export const getAgentByID = async (req, res) => {
  try {
    const agentID = req.params.id;
    const userId = req.userId;

    const agent = await AgentModel.findOne({
      _id: agentID,
      userId,
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Agent not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Agent fetched successfully",
      agent,
    });

  } catch (error) {
    console.error("Get Agent By ID error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid Agent ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// DELETE AGENT
export const deleteAgent = async (req, res) => {
  try {
    const agentID = req.params.id;
    const userId = req.user._id;

    const agent = await AgentModel.findOneAndDelete({
      _id: agentID,
      userId,
    });



    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Agent not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Agent deleted successfully",
    });

  } catch (error) {
    console.error("Delete Agent error:", error);

    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid Agent ID",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
