import { bindings, defineConfig } from "cf/config";
// Importing the entry point (instead of giving its path as a string) lets cf infer
// its exports, so `exports.default` in the tests is typed, not "possibly undefined".
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    // Each step deploys as its own Worker, so earlier steps stay live while they are graded.
    name: "learn-mcp-step-03",
    // The Worker's entry point. cf builds it with Cloudflare's Vite plugin.
    entrypoint,
    // The day this step was created, in UTC. No nodejs_compat flag:
    // Node.js compatibility is on by default from 2026-08-04.
    compatibilityDate: "2026-12-17",
    env: {
      // Notes live in Workers KV so every copy of the Worker can read them (book lesson 17.4).
      // This step's own namespace (learn-mcp-step-03-notes), never step 02's.
      NOTES: bindings.kv({ id: "ed76f3871f5a42108d3bde00bc296237" }),
    },
  },
});
