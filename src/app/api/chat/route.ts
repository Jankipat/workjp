import { NextRequest } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSystemPrompt } from "@/ai/system-prompt";
import { aiTools } from "@/ai/tools";
import { handleToolCall } from "@/ai/tool-handlers";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  try {
    const { messages, cartItems } = await req.json();

    // Build the system prompt with current cart context
    let systemPrompt = getSystemPrompt();
    if (cartItems && cartItems.length > 0) {
      systemPrompt += `\n\n## Current Cart\nThe customer currently has these items in their cart:\n${cartItems
        .map(
          (item: { productName: string; quantity: number; price: number }) =>
            `- ${item.quantity}x ${item.productName} ($${item.price.toFixed(2)})`
        )
        .join("\n")}`;
    }

    // Format messages for Claude API
    const claudeMessages: Anthropic.MessageParam[] = messages.map(
      (m: { role: string; content: string }) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })
    );

    // Agentic loop: keep calling Claude until we get a final text response
    let currentMessages = [...claudeMessages];
    let finalText = "";
    let toolActions: unknown[] = [];

    for (let i = 0; i < 10; i++) {
      // Max 10 tool-use iterations
      const response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemPrompt,
        tools: aiTools,
        messages: currentMessages,
      });

      // Process response content blocks
      const textParts: string[] = [];
      const toolUseBlocks: Anthropic.ToolUseBlock[] = [];

      for (const block of response.content) {
        if (block.type === "text") {
          textParts.push(block.text);
        } else if (block.type === "tool_use") {
          toolUseBlocks.push(block);
        }
      }

      // If there are tool calls, execute them and continue the loop
      if (toolUseBlocks.length > 0) {
        // Add the assistant message with all blocks
        currentMessages.push({
          role: "assistant",
          content: response.content,
        });

        // Execute each tool and build tool results
        const toolResults: Anthropic.ToolResultBlockParam[] = [];
        for (const toolBlock of toolUseBlocks) {
          const result = await handleToolCall(
            toolBlock.name,
            toolBlock.input as Record<string, unknown>
          );

          // Check if the tool returned an action (client-side action)
          try {
            const parsed = JSON.parse(result);
            if (parsed.action) {
              toolActions.push(parsed);
            }
          } catch {
            // not JSON, that's fine
          }

          toolResults.push({
            type: "tool_result",
            tool_use_id: toolBlock.id,
            content: result,
          });
        }

        currentMessages.push({
          role: "user",
          content: toolResults,
        });

        // If stop_reason is end_turn and we have text, we're done
        if (response.stop_reason === "end_turn" && textParts.length > 0) {
          finalText = textParts.join("\n");
          break;
        }

        // Otherwise continue the loop for the next Claude response
        continue;
      }

      // No tool calls — collect final text and exit
      finalText = textParts.join("\n");
      break;
    }

    return Response.json({
      message: finalText,
      actions: toolActions,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return Response.json(
      {
        message:
          "I'm sorry, I'm having trouble connecting right now. Please try again in a moment, or call us at (555) 123-4567 for immediate help.",
        actions: [],
      },
      { status: 500 }
    );
  }
}
