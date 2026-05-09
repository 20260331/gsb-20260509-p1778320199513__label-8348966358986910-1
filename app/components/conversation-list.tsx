"use client";

import { MessageSquare, Plus, Trash2 } from "lucide-react";
import { useChatStore } from "../store/chat";
import { cn } from "../lib/cn";

export function ConversationList() {
  const {
    conversations,
    activeConversationId,
    createConversation,
    selectConversation,
    deleteConversation,
  } = useChatStore();

  return (
    <div className="glass flex h-full flex-col gap-3 rounded-3xl border border-white/10 p-4 shadow-xl">
      <button
        onClick={createConversation}
        className="flex items-center justify-center gap-2 rounded-2xl border border-accent/40 bg-accent/20 px-4 py-3 text-sm font-medium text-accent transition hover:bg-accent/30"
      >
        <Plus size={18} />
        新建对话
      </button>

      <div className="scrollbar flex-1 space-y-2 overflow-y-auto">
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className="group relative"
          >
            <button
              onClick={() => selectConversation(conv.id)}
              className={cn(
                "w-full rounded-2xl border px-4 py-3 text-left transition",
                conv.id === activeConversationId
                  ? "border-accent/50 bg-accent/15 text-white"
                  : "border-white/5 bg-white/5 text-gray-200 hover:border-white/20 hover:bg-white/10"
              )}
            >
              <div className="flex items-center gap-2">
                <MessageSquare size={16} className="shrink-0" />
                <span className="truncate text-sm">{conv.title || "新对话"}</span>
              </div>
            </button>
            {conversations.length > 1 && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  deleteConversation(conv.id);
                }}
                className={cn(
                  "absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-lg p-1.5 transition group-hover:block",
                  conv.id === activeConversationId
                    ? "text-gray-300 hover:bg-white/20"
                    : "text-gray-400 hover:bg-white/10"
                )}
                title="删除对话"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
