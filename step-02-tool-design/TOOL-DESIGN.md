# Tool design: a bad delete tool and a good one

Both tools below delete the same thing: one note in Workers KV. The code that does the deleting is almost the same. The difference is in what the **model** sees before it calls the tool, and in what it hears back afterwards. The model never reads the code, so those parts are the whole interface.

- Bad version: [`src/bad-design.ts`](src/bad-design.ts), a tool called `handle`. It is never registered, so it is never deployed.
- Good version: `delete_note` in [`src/server.ts`](src/server.ts).

## Side by side

| Part | Bad (`handle`) | Good (`delete_note`) | What it changes for the model |
| --- | --- | --- | --- |
| Name | `handle` | `delete_note` | Users say "delete my note", not "handle". Some clients, claude.ai among them, search tool names and descriptions for the user's words and show the model only the matches, so `handle` may never even be offered. |
| Description | none | "Permanently delete one saved note by its ID. This cannot be undone. If you don't have the ID, call list_notes first to find it." | The model knows when to use the tool, that it can't be undone, and what to do when it has no ID. |
| Input schema | `input: z.string()` | `id: z.uuid()` with a `.describe()` that gives an example | An account name, `"all"` or a half-copied ID is rejected before the tool runs, with an error that names the field. |
| Annotations | none | `title`, `readOnlyHint: false`, `destructiveHint: true`, `idempotentHint: true`, `openWorldHint: false` | The host knows the tool deletes data, so it can ask the user to confirm first. With no annotations, the host has to guess. |
| Wrong ID | deletes nothing and still says `"ok"` | `isError: true` with "No note has the ID … Call list_notes to see the notes that exist." | The model doesn't tell the user a note is gone when it isn't, and it knows its next step. |
| Result | `"ok"` | `{ id, deleted: true }` plus a one-line text summary | The model can tell the user exactly which note was removed, and code can rely on the shape. |

## The same request, with each tool

A sales rep says: *"Delete the Karachi Foods note."*

**With `handle`.** The tool has no description, so the model guesses from the word `input` and passes `"Karachi Foods"`. The tool deletes the key `note:Karachi Foods`, which doesn't exist, and returns `"ok"`. The model tells the rep the note is deleted. The real note is still there, and nobody knows. If the model had guessed a real ID instead, the host would have had no annotation telling it to ask first, so the wrong note could have gone without a confirmation.

**With `delete_note`.** The schema asks for a UUID, and the description says to call `list_notes` first. So the model lists the notes, finds the Karachi Foods note and its ID, and calls `delete_note` with that ID. Because of `destructiveHint`, the host can ask the rep to confirm. The result says which ID was deleted. If the ID was wrong, the model gets a clear error and a next step instead of a false "ok".

## The principles behind it

1. **The description is the contract.** Say what the tool does, what it returns and what it doesn't do.
2. **Names are search keys.** Name tools the way users talk.
3. **Schemas are guardrails.** Every constraint in the schema is a wrong call that fails early, with a clear reason.
4. **Annotations tell the host what is safe.** They are hints, not security: a host may ignore them, so the server still has to protect itself (confirmations come in step 16).
5. **Errors say what to do next.** A recoverable error turns a dead end into the next call; a silent "ok" turns it into a wrong answer.

## Related practice questions

Questions 1 (annotations for a delete tool), 5 (a useful not-found error) and 6 (why separate tools beat one tool with an `action` field) in this step's README test the same ideas.
