import { McpServer } from "@modelcontextprotocol/server";
import {
  serveStdio,
  StdioServerTransport,
} from "@modelcontextprotocol/server/stdio";
import { z } from "zod";
import dotenv from "dotenv";

import { TavilySearch } from "@langchain/tavily";
dotenv.config();
const server = new McpServer({
  name: "automate-ai-mco-server",
  version: "1.0.0",
});

const tavily_tool = new TavilySearch({
  maxResults: 5,
  topic: "general",
});

server.registerTool(
  "web_search",
  {
    description:
      "Search the web for current information, tutorials, and news. ",
    inputSchema: z.object({
      query: z.string(),
    }),
  },

  async ({ query }) => {
  try {
    const res = await tavily_tool.invoke({query});
    console.log("this is tavily res",res);

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(res),
        },
      ],
    };
  } catch (error) {
    console.error("Tavily Search Error:", error);

    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Web search failed: ${error.message}`,
        },
      ],
    };
  }
}

);

const main = async () => {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.log("MCP server connect");
};

main().catch((error) => {
  console.log("mcp server error", error);
  process.exit(1);
});
