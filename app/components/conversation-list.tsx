"use client";

import { MessageSquare, Plus, Trash2, Loader2 } from "lucide-react";
import { useChatStore } from "../store/chat";
import { cn } from "../lib/cn";

export function ConversationList() {
  const {
    conversations,
    activeConversationId,
    createConversation,
    switchConversation,
    deleteConversation,
  } = useChatStore();

  return (
    <div className="glass flex h-full flex-col gap-3 rounded-3xl border border-white/10 p-4 shadow-xl">
      <button
        onClick={createConversation}
        className="flex items-center justify-center gap-2 rounded-2xl border border-accent/60 bg-accent/20 px-4 py-3 text-sm font-medium text-accent transition hover:bg-accent/30"
      >
        <Plus size={18} />
        新建对话
      </button>

      <div className="mt-2 flex-1 space-y-2 overflow-y-auto scrollbar">
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={cn(
              "group relative flex items-center gap-3 rounded-2xl border px-4 py-3 transition cursor-pointer",
              conv.streamingId
                ? "border-accent bg-accent/30 shadow-lg shadow-accent/20"
                : activeConversationId === conv.id
                ? "border-accent/60 bg-accent/20"
                : "border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10"
            )}
            onClick={() => switchConversation(conv.id)}
          >
            <div className="relative flex items-center justify-center">
              <MessageSquare
                size={18}
                className={cn(
                  "shrink-0 transition-all",
                  conv.streamingId
                    ? "text-accent"
                    : activeConversationId === conv.id
                    ? "text-accent"
                    : "text-gray-400"
                )}
              />
              {conv.streamingId && (
                <div className="absolute -inset-1">
                  <div className="absolute inset-0 rounded-full bg-accent/30 animate-ping"></div>
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span
                className={cn(
                  "block truncate text-sm",
                  conv.streamingId ? "text-accent font-medium" : "text-gray-100"
                )}
              >
                {conv.title}
              </span>
              {conv.streamingId && (
                <span className="flex items-center gap-1 text-xs text-accent/80">
                  <span className="flex gap-0.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: "0ms" }}></span>
                    <span className="h-1.5 w-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: "150ms" }}></span>
                    <span className="h-1.5 w-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: "300ms" }}></span>
                  </span>
                  正在回复...
                </span>
              )}
            </div>
            {conv.streamingId ? (
              <Loader2 size={16} className="animate-spin text-accent shrink-0" />
            ) : (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conv.id);
                }}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-500/20 rounded-lg"
              >
                <Trash2 size={16} className="text-red-400" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
