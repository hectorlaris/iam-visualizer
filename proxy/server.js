import express from "express";
import cors from "cors";
import
    {
        BedrockRuntimeClient,
        ConverseCommand,
    } from "@aws-sdk/client-bedrock-runtime";

const app = express();
app.use(cors());
app.use(express.json({ limit: "100kb" }));

const client = new BedrockRuntimeClient({ region: "us-east-1" });
const MODEL_ID = "amazon.nova-lite-v1:0";

/**
 * OpenAI-compatible endpoint that proxies to Amazon Bedrock.
 * Accepts the same request format the frontend already sends.
 */
app.post("/v1/chat/completions", async (req, res) =>
{
    try
    {
        const { messages, temperature = 0.3, max_tokens = 2048 } = req.body;

        if (!messages || !Array.isArray(messages))
        {
            return res.status(400).json({ error: { message: "messages array is required" } });
        }

        // Separate system message from conversation messages
        const systemMessages = messages.filter((m) => m.role === "system");
        const conversationMessages = messages.filter((m) => m.role !== "system");

        // Convert to Bedrock Converse format
        const bedrockMessages = conversationMessages.map((m) => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: [{ text: m.content }],
        }));

        const input = {
            modelId: MODEL_ID,
            messages: bedrockMessages,
            inferenceConfig: {
                maxTokens: max_tokens,
                temperature,
            },
        };

        // Add system prompt if present
        if (systemMessages.length > 0)
        {
            input.system = systemMessages.map((m) => ({ text: m.content }));
        }

        const command = new ConverseCommand(input);
        const response = await client.send(command);

        const outputText =
            response.output?.message?.content?.[0]?.text ?? "";
        const stopReason = response.stopReason ?? "end_turn";

        // Return in OpenAI-compatible format
        res.json({
            id: `chatcmpl-${Date.now()}`,
            object: "chat.completion",
            created: Math.floor(Date.now() / 1000),
            model: MODEL_ID,
            choices: [
                {
                    index: 0,
                    message: { role: "assistant", content: outputText },
                    finish_reason: stopReason === "end_turn" ? "stop" : stopReason,
                },
            ],
            usage: {
                prompt_tokens: response.usage?.inputTokens ?? 0,
                completion_tokens: response.usage?.outputTokens ?? 0,
                total_tokens:
                    (response.usage?.inputTokens ?? 0) +
                    (response.usage?.outputTokens ?? 0),
            },
        });
    } catch (error)
    {
        console.error("Bedrock error:", error.message);

        const status = error.name === "ThrottlingException" ? 429 : 500;
        res.status(status).json({
            error: {
                message: error.message || "Internal server error",
                type: error.name || "server_error",
            },
        });
    }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () =>
{
    console.log(`Bedrock proxy running on http://localhost:${PORT}`);
    console.log(`Model: ${MODEL_ID} | Region: us-east-1`);
});
