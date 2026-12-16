
import { HumanMessage } from "@langchain/core/messages";
import chatGraph from "../utils/chatGroq.js";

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
          thread_id:conversationId,
        },
      }
    );

    const lastMessage =
      data.messages[data.messages.length - 1].content;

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
