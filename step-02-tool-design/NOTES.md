Live MCP server: https://learn-mcp-step-02.learnmcp.workers.dev/mcp

# Step 02: Designing Good Tools

## What I built

- Four notes tools for Stockroom's sales reps: `list_notes`, `get_note`, `create_note` and `delete_note`.
- Notes are stored in Workers KV (binding `NOTES`, namespace `learn-mcp-step-02-notes`), never in the Worker's memory.
- Tight Zod schemas: UUID IDs, a `kind` enum (`call`, `meeting`, `email`, `follow_up`, `other`), length limits, and a page `limit` of 1 to 50.
- Structured content plus a short text summary on every tool. Note text is labelled as user-written data, not instructions.
- Annotations: `title` on every tool, `readOnlyHint` on the read tools, `destructiveHint` and `idempotentHint` on `delete_note`.
- Recoverable errors: "not found" with a next step, and invalid input that names the field.
- A deliberately bad tool (`src/bad-design.ts`, never registered or deployed) and the comparison in `TOOL-DESIGN.md`.

## How to run

```
npm install
npm run typecheck
npm test
npm run dev
npm run deploy
```

`npm test` runs 4 tests in the Workers runtime: 20 concurrent `create_note` calls read back with `get_note`, a not-found error, invalid input, and delete.

## Decisions

- Wrangler 4.171.1 with `@cloudflare/vitest-plugin` 1.10.4: the oldest pair whose runtime accepts `compatibility_date` 2026-12-09. Both use the same workerd.
- The `ws` audit warning from step 01 is gone: the newer miniflare uses ws 8.23.1, and `npm audit` shows 0 vulnerabilities.
- Note IDs are random UUIDs, so `list_notes` is not in date order. Its description says so.
- `list_notes` reads each note's preview from KV metadata, so one page needs one KV call.
- `delete_note` checks that the note exists first, so a wrong ID gives "not found" instead of a silent success.
- One of my tests always passed: it looked for "id", which is also inside the word "Invalid". I changed it to look for "id: Invalid UUID".

## Testing in Claude and ChatGPT

- Claude: 6 of 6 prompts picked the right tool. It asked before deleting, and it refused to delete a note that did not exist.
- ChatGPT: "Remind me…" used ChatGPT's own reminder, not `create_note`.
- ChatGPT said "No duplicate note was created", but `list_notes` showed it had created a second note. The chat text is not proof; the tool calls and the data are.
- A note saved in Claude showed up in ChatGPT, because both read the same KV namespace.
- ChatGPT's "Allow low-risk" setting ran the read-only tools without asking.

Practice: 1 B, 2 A, 3 C, 4 D, 5 A, 6 B, 7 D, 8 A, 9 C, 10 D (10/10)

## Reflection

**Learned:** Workers KV is needed because Cloudflare runs many copies of my Worker, and a note kept in one copy's memory is missing in the others; I saw it when a note I saved in Claude showed up in ChatGPT with the same ID.

**Hard:** ChatGPT used its own reminder instead of my create_note tool; I got past it by using a prompt with words from my tool's description, "saved customer notes", and then it picked my tool.

**Next on my own:** why a note's text must be treated as data, not instructions, from book lesson 17.7, "What if a record tells the AI what to do?".
