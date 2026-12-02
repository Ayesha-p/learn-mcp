import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// Created ONCE, when the Worker starts. The handler holds only configuration
// (the route and a reference to the factory), never data from a request.
// We pass the factory itself, not a server: the handler calls it on every request.
const handler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  // Every HTTP request to this Worker arrives here and is passed to the handler.
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
