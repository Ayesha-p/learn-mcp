Live MCP URL: https://learn-mcp-step-03.learnmcp.workers.dev/mcp

# Step 03 notes

## Why prompts are rarely used, and how skills differ

**(a) Why prompts are rarely used:** Prompts kam istemal hote hain kyunki unhein user chunta hai, model nahi. Agar user ko pata hi na ho ke / menu mein prompt hai, to kaise chalayega.

**(b) How skills over MCP (step 10) differ:** Prompt ek dafa chalta hai jab user khud chune. Skill ko model khud load karta hai jab description user ki baat se match ho, aur woh kaam karne ka tareeqa hoti hai.

## Tool, resource or prompt?

| Feature | Type | Why |
|---|---|---|
| `list_notes` | Tool | Model khud chunta hai jab use notes dekhne hon. |
| `get_note` | Tool | Model khud chunta hai. `note://{id}` bhi rakha hai, kyunki tool model chunta hai aur resource user. |
| `create_note` | Tool | Woh data badalta hai, aur resource sirf parhne ke liye hota hai. |
| `delete_note` | Tool | Woh data badalta hai, aur resource sirf parhne ke liye hota hai. |
| `note://{id}` | Resource | User khud note attach karta hai, aur yeh sirf parhne ke liye hai. |
| `summarize_notes` | Prompt | Agar yeh tool hota to model khud chala leta. Lekin khulasa to model khud bhi likh sakta hai. Prompt sirf user ke liye ek shortcut hai, taa ke usay lambi hidayat khud na likhni pare. |

**Should anything move?** Nahi, kuch nahi badlega, kyunki jo data badalta hai woh tool hai, jo sirf parhne ke liye hai woh resource hai, aur jo user ka shortcut hai woh prompt hai.

## How Claude and ChatGPT show resources and prompts

Claude ne prompt + menu mein dikhaya, lekin ChatGPT ne nahi. Resources (notes attach karna) Claude aur ChatGPT mein nahi mile, is liye maine resource MCP Inspector mein dikhaya. Prompt ke baghair ChatGPT ke khulase mein IDs nahi thin, jabke prompt wale khulase mein IDs thin. ChatGPT ne doosri dafa tool dobara nahi chalaya.

Screenshots: `claude.png` (prompt), `chatgpt.png` (tools), `inspector-resource.png` (resource)

## Reflection

- **What I learned:** Maine seekha ke tool model chunta hai aur resource user.
- **What was hard and how I got past it:** Node update karna mushkil tha, aur maine `winget install OpenJS.NodeJS.LTS` chala kar hal kiya.
- **What I will learn next on my own:** Main aage khud MCP Inspector ko achhi tarah chalana seekhungi.
