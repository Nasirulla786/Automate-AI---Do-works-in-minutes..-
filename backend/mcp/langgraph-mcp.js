import { MCPAdapter } from "@langchain/mcp-adapters";
import { fileURLToPath } from "node:url";
import path, { dirname } from "node:path";

const _filename = fileURLToPath(import.meta.url); //current file langgraph-mpc.js
const dirName = dirname(_filename); // iss file kaa parent folder
const serverPath = path.join(dirName, "server.js");



const adapter = new MCPAdapter({
  servers: {
    automate: {
      transport: "stdio",
      command: process.execPath,
      args: [serverPath],
    },
  },
});



export const getMcpTools = async () => {
  try {
    const tools = await adapter.listTools();
    return tools;
  } catch (error) {
    console.error("MCP Tools Error:", error);
    throw error;
  }
};
