import { createMcpHandler } from "agents/mcp/server";
import { createServer } from "./server";

// Created ONCE, when the Worker starts. The handler holds only configuration
// (the route and a reference to the factory), never data from a request.
// We pass a factory, not a server: the handler calls it on every request.
// When a tool creates or deletes a note, the server tells clients listening on
// subscriptions/listen through handler.notify. Using `handler` inside its own
// factory is fine: the arrow function only runs on a request, after `handler` exists.
const handler = createMcpHandler(
  () => createServer(() => handler.notify.resourcesChanged()),
  { route: "/mcp" },
);

export default {
  // Every HTTP request to this Worker arrives here and is passed to the handler.
  fetch(request, env, ctx) {
    return handler(request, env, ctx);
  },
} satisfies ExportedHandler<Env>;
