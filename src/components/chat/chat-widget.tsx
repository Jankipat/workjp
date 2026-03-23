"use client";

import { useChatStore } from "@/stores/chat-store";
import { ChatPanel } from "./chat-panel";

export function ChatWidget() {
  const { isOpen, toggleOpen } = useChatStore();

  return (
    <>
      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-4 z-50 w-[380px] h-[520px] max-h-[80vh] bg-white rounded-2xl shadow-2xl border border-tan/30 flex flex-col overflow-hidden">
          <ChatPanel onClose={toggleOpen} />
        </div>
      )}

      {/* Floating Chat Button */}
      <button
        onClick={toggleOpen}
        className="fixed bottom-4 right-4 z-50 bg-primary hover:bg-primary-dark text-secondary w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105"
        aria-label="Chat with Manny"
      >
        {isOpen ? (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        )}
      </button>
    </>
  );
}
