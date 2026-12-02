import { exports } from "cloudflare:workers";
import { beforeAll, describe, expect, it } from "vitest";

const PROTOCOL_VERSION = "2026-07-28";

// The parts of a greet reply this test checks.
type GreetReply = {
  jsonrpc: "2.0";
  id: number;
  result: {
    content: { type: string; text: string }[];
    structuredContent: { greeting: string };
  };
};

// The server may answer with plain JSON or a Server-Sent Events stream; a client must handle both.
async function readReply(response: Response): Promise<GreetReply> {
  const contentType = response.headers.get("Content-Type") ?? "";
  if (contentType.includes("text/event-stream")) {
    const dataLines = (await response.text())
      .split("\n")
      .filter((line) => line.startsWith("data:"));
    // The final JSON-RPC response is the last data line in the stream.
    return JSON.parse(dataLines[dataLines.length - 1].slice("data:".length)) as GreetReply;
  }
  return (await response.json()) as GreetReply;
}

// Sends one stateless tools/call request to the Worker, exactly as an MCP client would over HTTP.
async function callGreet(id: number, name: string): Promise<GreetReply> {
  const response = await exports.default.fetch("http://example.com/mcp", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      "MCP-Protocol-Version": PROTOCOL_VERSION,
      "Mcp-Method": "tools/call",
      "Mcp-Name": "greet",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id,
      method: "tools/call",
      params: {
        name: "greet",
        arguments: { name },
        // No handshake since 2026-07-28: every request carries its own version and capabilities.
        _meta: {
          "io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
          "io.modelcontextprotocol/clientCapabilities": {},
          "io.modelcontextprotocol/clientInfo": { name: "step-01-tests", version: "0.0.0" },
        },
      },
    }),
  });

  expect(response.status).toBe(200);
  return readReply(response);
}

describe("stateless MCP server", () => {
  // The first request loads the Worker and its libraries into a fresh runtime, which can take
  // a few seconds. Warm up once here, so the test below measures concurrency, not cold start.
  beforeAll(async () => {
    await callGreet(0, "Warm-up");
  }, 30_000);

  it("keeps 20 concurrent greet calls apart", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `Customer ${i + 1}`);

    // Fire all 20 requests at once, so they overlap inside the Worker.
    const replies = await Promise.all(names.map((name, i) => callGreet(i + 1, name)));

    replies.forEach((reply, i) => {
      const expected = `Hello, ${names[i]}! Welcome to Stockroom's MCP server.`;
      // Each reply answers its own request id...
      expect(reply.id).toBe(i + 1);
      // ...and carries exactly its own name, in both the text and the structured result.
      expect(reply.result.content[0].text).toBe(expected);
      expect(reply.result.structuredContent.greeting).toBe(expected);
    });
  });
});
