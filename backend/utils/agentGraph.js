import { ChatGroq } from "@langchain/groq";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";

import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";
import { ToolNode } from "@langchain/langgraph/prebuilt";

import { SystemMessage } from "@langchain/core/messages";

import dotenv from "dotenv";
import { getMcpTools } from "../mcp/langgraph-mcp.js";

dotenv.config();

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxTokens: undefined,
  maxRetries: 0,
});

const client = new MongoClient(process.env.MONGO_URL);

const checkpointer = new MongoDBSaver({
  client,
});



export const createAgentGraph = async (agent, userId) => {
  const mcpTools = await getMcpTools();

  // Bind MCP tools with LLM
  const llmWithTools = llm.bindTools(mcpTools);

  const systemPrompt = `
You are Automate AI, a helpful personal AI assistant.

AGENT INSTRUCTIONS:
${agent.instructions || "Answer user questions helpfully and use available tools when required."}

CURRENT DATE AND TIME:
${new Date().toLocaleString("en-IN", {
  timeZone: "Asia/Kolkata",
  dateStyle: "full",
  timeStyle: "long",
})}

GENERAL RULES:

1. Use Asia/Kolkata as the default timezone.
2. Answer ordinary questions directly.
3. Use web search when current information is required.
4. Never fabricate tool results.
5. Use tools only when necessary.
6. After receiving tool results, analyze them and provide a final answer.
7. Never expose internal reasoning or credentials.
8. Be concise, accurate and helpful.

WEB SEARCH RULES:

1. Use automate_web_search when online research is required.
2. Search for current information when necessary.
3. Analyze returned search results.
4. Do not merely repeat raw search results.
5. If search fails, explain the failure honestly.

ACTION RULES:

1. Use appropriate tools for requested actions.
2. Never claim an action succeeded without tool confirmation.
3. Follow the application's approval mechanism for actions.
4. Ask for missing essential information.

FINAL RESPONSE:

Always provide a natural-language response to the user's request.
If a tool was executed, use its result to formulate your answer.
`;

  const chatNode = async (state) => {
    const recentMessages = state.messages.slice(-2);
    const res = await llmWithTools.invoke([
      new SystemMessage(systemPrompt),
      ...recentMessages,
    ]);

    console.log(res);

    return {
      messages: [res],
    };
  };

  const toolNode = new ToolNode(mcpTools);

  const approvalTools = [
    "send_email",
    "create_calendar_event",
    "publish_instagram_image",
  ];

  const routeAfterChat = (state) => {
    // Always inspect the latest message
    const lastMessage = state.messages.at(-1);

    // No tool calls: finish graph
    if (!lastMessage?.tool_calls?.length) {
      return "__end__";
    }

    const requiresApproval = lastMessage.tool_calls.some((toolCall) =>
      approvalTools.includes(toolCall.name),
    );

    if (requiresApproval) {
      console.log("APPROVAL REQUIRED");
      return "actionApproval";
    }

    return "tools";
  };

  // ========================================
  // 9. GRAPH WORKFLOW
  // ========================================

  const workFlow = new StateGraph(MessagesAnnotation)

    .addNode("chatNode", chatNode)

    .addNode("tools", toolNode)

    // Starting point
    .addEdge("__start__", "chatNode")

    // Conditional routing
    .addConditionalEdges("chatNode", routeAfterChat)

    // After tool execution, return to LLM
    .addEdge("tools", "chatNode");

  // ========================================
  // 10. COMPILE GRAPH
  // ========================================

  const chatAgentGraph = workFlow.compile({
    checkpointer,
  });



  return chatAgentGraph;
};
