import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Name and version the server reports to clients. Safe in module scope:
// it is the same for every request and never changes.
const SERVER_INFO = { name: "learn-mcp-step-01", version: "0.1.0" } as const;

// Pure helper with no state, so it is safe in module scope.
// Returns null when the timezone is not a valid IANA name.
function formatTimeIn(timezone: string, now: Date): string | null {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      dateStyle: "full",
      timeStyle: "long",
    }).format(now);
  } catch {
    // Intl throws a RangeError for unknown timezones such as "Mars/Base".
    return null;
  }
}

/**
 * Builds a fresh MCP server for ONE request.
 * createMcpHandler calls this on every request, so nothing from one request
 * (its arguments, its results) can leak into the next.
 */
export function createServer(): McpServer {
  const server = new McpServer(SERVER_INFO);

  server.registerTool(
    "greet",
    {
      title: "Greet someone",
      description:
        "Return a short, friendly greeting for a person. Use this when the user asks you to greet or say hello to someone by name.",
      inputSchema: z.object({
        name: z
          .string()
          .trim()
          .min(1)
          .max(100)
          .describe('The person\'s name, for example "Ayesha". 1 to 100 characters.'),
      }),
      outputSchema: z.object({ greeting: z.string() }),
      annotations: { title: "Greet someone", readOnlyHint: true, openWorldHint: false },
    },
    async ({ name }) => {
      const greeting = `Hello, ${name}! Welcome to Stockroom's MCP server.`;
      return {
        content: [{ type: "text", text: greeting }],
        structuredContent: { greeting },
      };
    },
  );

  server.registerTool(
    "get_time",
    {
      title: "Get the current time",
      description:
        'Return the current date and time. Pass an IANA timezone (for example "Asia/Karachi" or "America/New_York") to get the local time there; leave it out to get UTC.',
      inputSchema: z.object({
        timezone: z
          .string()
          .trim()
          .min(1)
          .max(64)
          .optional()
          .describe('IANA timezone name, for example "Asia/Karachi". Defaults to "UTC".'),
      }),
      outputSchema: z.object({
        timezone: z.string(),
        localTime: z.string(),
        iso: z.string(),
      }),
      annotations: { title: "Get the current time", readOnlyHint: true, openWorldHint: false },
    },
    async ({ timezone = "UTC" }) => {
      const now = new Date();
      const localTime = formatTimeIn(timezone, now);

      if (localTime === null) {
        // A recoverable tool error: the model reads this text and can retry with a valid name.
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `Unknown timezone "${timezone}". Use an IANA timezone name such as "Asia/Karachi", "Europe/London" or "UTC", or leave timezone out to get UTC.`,
            },
          ],
        };
      }

      return {
        content: [{ type: "text", text: `It is ${localTime} in ${timezone}.` }],
        structuredContent: { timezone, localTime, iso: now.toISOString() },
      };
    },
  );

  return server;
}
