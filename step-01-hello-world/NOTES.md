# Step 01 notes

Live MCP server: https://learn-mcp-step-01.learnmcp.workers.dev/mcp

## What I built
A remote MCP server on Cloudflare Workers with two read-only tools:
- greet: takes a name (1 to 100 characters) and returns a greeting.
- get_time: takes an optional IANA timezone (default UTC) and returns the current time.
An unknown timezone returns a tool error with a hint, so the model can retry.

## How to run, test and deploy
All commands run inside step-01-hello-world/.
- npm install
- npm run dev (local server at http://127.0.0.1:8787/mcp)
- npm run typecheck
- npm test (20 concurrent greet calls in the Workers runtime)
- npm run deploy (after npx wrangler login)
Versions are pinned exactly in package.json.

## Proof it works
- Claude: claude.png
- ChatGPT: chatgpt.png
- Also checked with MCP Inspector 2.16.0 (local and live URL). GET / gives 404 and GET /mcp gives 405, as expected.
- I built this with Claude Code in Manual mode: I read each plan and diff, approved each command, and ran commit, push and tag myself in GitHub Desktop.
## My decisions
1. The README says "Workers test pool", but that package (@cloudflare/vitest-pool-workers) is deprecated on npm and renamed to @cloudflare/vitest-plugin. I used the new one.
2. I first picked plugin 1.8.5, but its runtime was older than my compatibility_date and the test would not start. I switched to 1.10.0, which uses the same runtime as my Wrangler 4.169.0.
3. npm audit shows 3 to 4 "high" findings, all from one ws issue (ws -> miniflare -> wrangler). It is dev-only: npm audit --omit=dev shows 0. I did not run npm audit fix --force because it would downgrade Wrangler to version 3.
4. The first test run timed out because of cold start. I added one warm-up request instead of raising the test timeout, so a real slowdown would still fail the test.
5. Mutation check: I temporarily made one shared McpServer at module level. The test still passed.
   - Tested myself: the test passes with a shared server, and passes again after I restored the code.
   - Read from the library source (not run): the SDK writes each request's client info onto the server, and its legacy path rejects a server that is already serving another request.

## Why the factory pattern still matters
In step 01 the factory is not needed because greet only uses the name that comes with each request.
From step 4 every request will carry a user and a company, and they are different for every request.
If one McpServer were shared, one company's identity could stay on the server and be used for the next company's request, so one company could see another company's data.
So the factory builds a new server for every request. Nothing from one request can leak into the next.
It is like keeping the current user in a static property of a Laravel controller: two schools' requests would share it.
## Known small issues
- get_time says "... UTC in UTC." because the formatter already adds the timezone name.
- package.json version is 0.0.0 but the server reports 0.1.0.

## Not done yet
The server has no auth and is public. Auth comes in step 4.

## Reflection
**Learned:** a live MCP server runs on Cloudflare Workers and clients like ChatGPT and Claude reach it by a URL ending in /mcp, over Streamable HTTP; a local server on my laptop could not be reached from the internet.
**Hard:** With Claude Code, I found that `npm test` did not start because the test runtime (workerd, bundled with plugin 1.8.5) was older than my compatibility_date (2026-12-01). I found it by reading the error and comparing each plugin's miniflare version with `npm view`. I fixed it by switching to plugin 1.10.0, whose runtime is the same as my Wrangler 4.169.0.
**Next on my own:** learn the difference between a tool error and a protocol error from book lesson 17.3.