import { create } from "zustand";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface ChatStore {
  messages: ChatMessage[];
  isOpen: boolean;
  isLoading: boolean;
  conversationId: string | null;
  setOpen: (open: boolean) => void;
  toggleOpen: () => void;
  addMessage: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  setLoading: (loading: boolean) => void;
  updateLastAssistantMessage: (content: string) => void;
  clearMessages: () => void;
  setConversationId: (id: string) => void;
}

export const useChatStore = create<ChatStore>()((set, get) => ({
  messages: [],
  isOpen: false,
  isLoading: false,
  conversationId: null,

  setOpen: (open) => set({ isOpen: open }),
  toggleOpen: () => set({ isOpen: !get().isOpen }),

  addMessage: (message) =>
    set({
      messages: [
        ...get().messages,
        {
          ...message,
          id: crypto.randomUUID(),
          timestamp: new Date(),
        },
      ],
    }),

  setLoading: (loading) => set({ isLoading: loading }),

  updateLastAssistantMessage: (content) => {
    const messages = get().messages;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.role === "assistant") {
      set({
        messages: messages.map((m, i) =>
          i === messages.length - 1 ? { ...m, content } : m
        ),
      });
    }
  },

  clearMessages: () => set({ messages: [], conversationId: null }),
  setConversationId: (id) => set({ conversationId: id }),
}));
