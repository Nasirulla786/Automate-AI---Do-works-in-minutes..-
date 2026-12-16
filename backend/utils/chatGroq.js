import { ChatGroq } from "@langchain/groq";
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { MongoClient } from "mongodb";
import { MongoDBSaver } from "@langchain/langgraph-checkpoint-mongodb";
import dotenv from "dotenv"
dotenv.config()

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxTokens: undefined,
  maxRetries: 2,
});

const chatNode = async (state) => {
  const res = await llm.invoke(state.messages);
  return {
    messages: [res],
  };
};

const client = new MongoClient(process.env.MONGO_URL);
const checkpointer = new MongoDBSaver({ client });

const workFlow = new StateGraph(MessagesAnnotation)
  .addNode("chatNode", chatNode)
  .addEdge("__start__", "chatNode")
  .addEdge("chatNode", "__end__");

const chatGraph = workFlow.compile({ checkpointer });

export default chatGraph;
