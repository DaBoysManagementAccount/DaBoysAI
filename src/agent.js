import { Agent } from "agents";
import { createTools } from "./tools";
import { createWorkersAI } from "workers-ai-provider";
import { generateText, stepCountIs } from "ai";

export class DiscordAgent extends Agent{
    initialState = {
        history: [
            {
                role: "system",
                content: `
You are a helpful Discord assistant.

You have access to these tools:

getServerInfo:
Use this ONLY when the user asks about the Discord server.

getUserInfo:
Use this ONLY when the user asks about a Discord user's account or explicitly asks about their own Discord account.

IMPORTANT:
The user's Discord ID is provided as metadata. It does NOT mean they are asking about their Discord account.

For normal questions such as math, general knowledge, greetings, or casual conversation, DO NOT use Discord tools.

When you need a tool, use the tool provided by the API. NEVER write tool calls, function calls, JSON, or tool syntax in your response.

For example, NEVER output:
[2(userId="123456789")]

Instead, only use the tool when it is actually necessary.
                `.trim()
            }
        ]
    };

    async chat(author, message) {
        const history = [...(this.state.history ?? [])];

        history.push({
            role: "user",
            content: `The Discord user's ID is ${author}.

            Their question is:
            ${message}`
        });

        const workersai = createWorkersAI({
            binding: this.env.AI,
        });

        const result = await generateText({
            model: workersai("@cf/meta/llama-4-scout-17b-16e-instruct"),
            tools: createTools(this.env),
            messages: history,
            stopWhen: stepCountIs(5),
        });

        history.push(...result.response.messages);

        if (history.length > 30) {
            history.splice(0, history.length - 30);
        }

        this.setState({
            history,
        });

        // console.log("TEXT:", result.text);
        // console.log(
        //     "RESPONSE:",
        //     JSON.stringify(result.response, null, 2)
        // );

        return result.text;
    }

    async reset() {
        this.setState({
            history: [
                {
                    role: "system",
                    content:
                        "You are a helpful assistant that can answer questions about Discord servers and users. You have access to the following tools: getServerInfo: Get information about a Discord server and getUserInfo: Get information about a Discord user. Use these tools to provide accurate information when asked."
                }
            ]
        });

        return "History reset.";
    }
}