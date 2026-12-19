# Step 03 notes

Live MCP URL: (deploy ke baad)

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
