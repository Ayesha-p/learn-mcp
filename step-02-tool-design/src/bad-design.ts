import { env } from "cloudflare:workers";
import type { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// ⚠️ A DELIBERATELY BAD tool, kept only to compare with delete_note in server.ts.
// It is NEVER registered: createServer() does not call this function, so it is
// never deployed. See TOOL-DESIGN.md for what is wrong with it and why it matters.
export function registerBadDeleteTool(server: McpServer): void {
  server.registerTool(
    "handle", // ❌ vague name: handle what? A user never says "handle".
    {
      // ❌ no title and no description: the model must guess what this does.
      inputSchema: z.object({
        input: z.string(), // ❌ any string: an ID? an account name? "all"?
      }),
      // ❌ no outputSchema and no annotations: the host can't tell it deletes data.
    },
    async ({ input }) => {
      // ❌ no check: a wrong ID "succeeds" silently, and nothing says what was removed.
      await env.NOTES.delete(`note:${input}`);
      return { content: [{ type: "text", text: "ok" }] };
    },
  );
}
