"use client";

import { useState, useRef, useEffect } from "react";
import { useChatStore } from "@/stores/chat-store";
import { useCartStore } from "@/stores/cart-store";
import { ChatMessage } from "./chat-message";

const SUGGESTIONS = [
  "What bagels do you have?",
  "Show me breakfast sandwiches",
  "What are your hours?",
  "Help me find something gluten-free",
];

interface ChatPanelProps {
  onClose: () => void;
}

export function ChatPanel({ onClose }: ChatPanelProps) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { messages, addMessage, isLoading, setLoading } = useChatStore();
  const cartItems = useCartStore((s) => s.items);
  const addToCart = useCartStore((s) => s.addItem);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    addMessage({ role: "user", content: text });
    setInput("");
    setLoading(true);

    try {
      // Build message history for the API
      const apiMessages = [
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: "user", content: text },
      ];

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: apiMessages,
          cartItems,
        }),
      });

      const data = await res.json();

      // Handle tool actions
      if (data.actions && data.actions.length > 0) {
        for (const action of data.actions) {
          if (action.action === "ADD_TO_CART" && action.item) {
            addToCart(action.item);
          } else if (action.action === "REORDER" && action.items) {
            for (const item of action.items) {
              addToCart(item);
            }
          }
        }
      }

      addMessage({
        role: "assistant",
        content: data.message || "I apologize, I couldn't process that. Could you try again?",
      });
    } catch {
      addMessage({
        role: "assistant",
        content:
          "I'm sorry, I'm having trouble connecting. Please try again or call us at (555) 123-4567.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {/* Header */}
      <div className="bg-secondary text-cream px-4 py-3 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-secondary font-bold text-sm">
            M
          </div>
          <div>
            <h3 className="font-semibold text-sm">Manny</h3>
            <p className="text-xs text-cream/60">Manhattan Bagel Assistant</p>
          </div>
        </div>
        <button onClick={onClose} className="text-cream/60 hover:text-cream">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 chat-scroll">
        {messages.length === 0 && (
          <div className="text-center py-4">
            <div className="text-4xl mb-2">B</div>
            <p className="text-sm text-secondary/60 mb-4">
              Hi! I&apos;m Manny, your Manhattan Bagel assistant. How can I help you today?
            </p>
            {/* Suggestion chips */}
            <div className="flex flex-wrap gap-2 justify-center">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-xs px-3 py-1.5 bg-cream border border-tan/30 rounded-full text-secondary/70 hover:bg-primary hover:text-secondary transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <ChatMessage key={msg.id} message={msg} />
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-secondary/50 text-sm">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
              <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
              <div className="w-2 h-2 bg-primary/50 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
            </div>
            <span>Manny is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-tan/20 flex-shrink-0">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Manny anything..."
            disabled={isLoading}
            className="flex-1 px-3 py-2 border border-tan/30 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary bg-cream disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-primary text-secondary px-4 py-2 rounded-lg font-semibold text-sm hover:bg-primary-dark transition-colors disabled:opacity-50"
          >
            Send
          </button>
        </div>
      </form>
    </>
  );
}
