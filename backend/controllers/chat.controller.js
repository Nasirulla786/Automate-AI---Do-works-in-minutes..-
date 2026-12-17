import { HumanMessage } from "@langchain/core/messages";
import chatGraph from "../utils/chatGraph.js";
import AgentModel from "../models/agent.model.js";
import { createAgentGraph } from "../utils/agentGraph.js";

export const Chat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const conversationId = String(req.user._id);

    const data = await chatGraph.invoke(
      {
        messages: [new HumanMessage(message)],
      },
      {
        configurable: {
          thread_id: conversationId,
        },
      },
    );

    const lastMessage = data.messages[data.messages.length - 1].content;

    return res.status(200).json({
      success: true,
      response: lastMessage,
    });
  } catch (error) {
    console.error("Chat error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong",
    });
  }
};

export const agentChat = async (req, res) => {
  try {
    // 1. Get data from frontend
    const { message, agent } = req.body;

    // 2. Get authenticated user ID
    const userId = req.user._id;

    // 3. Validate request
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    if (!agent) {
      return res.status(400).json({
        success: false,
        message: "Agent name is required",
      });
    }



    // 4. Create a unique conversation thread for this user and agent
    // const thread_id = userId;

    // 5. Find selected agent from database
    const findAgent = await AgentModel.findOne({
      name: agent.name,
    });


    const thread_id = `${userId}_${findAgent._id}_${Date.now()}`;
    if (!findAgent) {
      return res.status(404).json({
        success: false,
        message: "Agent not found",
      });
    }

    // 6. Create LangGraph workflow
    const graph = await createAgentGraph(findAgent, userId);

    // 7. Execute graph with user's message
    const data = await graph.invoke(
      {
        messages: [new HumanMessage(message)],
      },
      {
        configurable: {
          thread_id:thread_id.toString(),
        },
          recursionLimit: 8,
      },
    );

    // 8. Get the last message from graph response
    const lastMessage = data.messages?.at(-1);

    if (!lastMessage) {
      return res.status(500).json({
        success: false,
        message: "No response received from AI",
      });
    }

    // 9. Extract AI response
    const aiResponse = lastMessage.content;

    // 10. Send response to frontend
    return res.status(200).json({
      success: true,
      agent: findAgent.name,
      thread_id,
      aiResponse,
    });
  } catch (error) {
    console.error("Agent Chat Error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong while processing your message",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};
