import {
  Server,
  StdioServerTransport,
} from "@modelcontextprotocol/sdk/server/index.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  TextContent,
} from "@modelcontextprotocol/sdk/types.js";

// 建立 MCP Server 實例
const server = new Server({
  name: "classwall-mcp-server",
  version: "1.0.0",
});

// 定義可用的工具
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_question_stats",
        description: "取得 ClassWall 問題統計資訊",
        inputSchema: {
          type: "object" as const,
          properties: {},
          required: [],
        },
      },
      {
        name: "format_question",
        description: "格式化問題內容",
        inputSchema: {
          type: "object" as const,
          properties: {
            content: {
              type: "string",
              description: "要格式化的問題內容",
            },
          },
          required: ["content"],
        },
      },
    ],
  };
});

// 處理工具呼叫
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request;

  if (name === "get_question_stats") {
    // 這裡可以連接到 Supabase 或你的資料來源
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              total_questions: 0,
              total_answers: 0,
              timestamp: new Date().toISOString(),
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "format_question") {
    const content = (args as { content: string }).content;
    const formatted = content
      .trim()
      .replace(/\s+/g, " ")
      .substring(0, 500);

    return {
      content: [
        {
          type: "text" as const,
          text: `格式化後的問題:\n${formatted}`,
        } as TextContent,
      ],
    };
  }

  return {
    content: [
      {
        type: "text" as const,
        text: `未知的工具: ${name}`,
      },
    ],
    isError: true,
  };
});

// 啟動伺服器
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("ClassWall MCP Server 已啟動");
