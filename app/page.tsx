"use client";

import { useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Loader2, Sparkles, Plus, MessageSquare, Trash2 } from "lucide-react";
import { useChatStore, useCurrentMessages } from "./store/chat";
import { ChatBubble } from "./components/chat-message";
import { cn } from "./lib/cn";

const suggestions = [
  "帮我写一段产品更新文案",
  "解释 Zustand 为什么简单好用",
  "Tailwind 怎么做玻璃拟态效果？",
  "给我 3 个落地的动效创意",
];

export default function Page() {
  const messages = useCurrentMessages();
  const { conversations, activeConversationId, input, setInput, sendMessage, streamingId, createConversation, switchConversation, deleteConversation } = useChatStore();
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, streamingId]);

  const disabled = useMemo(() => !input.trim() || Boolean(streamingId), [input, streamingId]);

  const handleSend = async () => {
    if (!input.trim()) return;
    await sendMessage(input.trim());
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center px-6 py-10">
      <div className="absolute inset-0 -z-10 overflow-hidden opacity-60">
        <div className="animate-pulse-slow absolute left-1/3 top-10 h-64 w-64 rounded-full bg-accent/30 blur-[120px]" />
        <div className="animate-pulse-slow absolute right-10 top-32 h-72 w-72 rounded-full bg-cyan-500/30 blur-[140px]" />
      </div>

      <div className="w-full max-w-5xl space-y-6">
        <header className="flex items-center justify-between rounded-3xl border border-white/10 bg-white/5 px-6 py-4 glass shadow-lg">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/20 text-accent shadow-inner shadow-accent/30">
              <Sparkles size={22} />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">ChatGPT 风格 Demo</p>
              <p className="text-sm text-gray-300">Next.js 15 · Tailwind · Zustand · Lucide</p>
            </div>
          </div>
          <button
            onClick={createConversation}
            className="flex items-center gap-2 rounded-full border border-white/10 px-3 py-2 text-sm text-gray-200 transition hover:border-accent/60 hover:bg-accent/10"
          >
            <Plus size={16} />
            新建对话
          </button>
        </header>

        <section className="grid gap-4 md:grid-cols-[0.65fr_1.4fr_0.9fr]">
          <aside className="glass flex h-[70vh] flex-col gap-2 overflow-hidden rounded-3xl border border-white/10 p-3 shadow-xl">
            <p className="shrink-0 px-2 py-1 text-xs font-medium uppercase tracking-wider text-gray-400">会话列表</p>
            <div className="scrollbar flex-1 space-y-1 overflow-y-auto">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  onClick={() => switchConversation(c.id)}
                  className={cn(
                    "group flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition",
                    c.id === activeConversationId
                      ? "bg-accent/20 text-white border border-accent/30"
                      : "text-gray-300 hover:bg-white/5 border border-transparent"
                  )}
                >
                  <MessageSquare size={15} className="shrink-0 opacity-60" />
                  <span className="flex-1 truncate">{c.title}</span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConversation(c.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.stopPropagation();
                        deleteConversation(c.id);
                      }
                    }}
                    className="shrink-0 rounded-md p-1 opacity-0 transition hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100"
                  >
                    <Trash2 size={13} />
                  </span>
                </button>
              ))}
            </div>
          </aside>

          <div className="glass relative flex h-[70vh] flex-col gap-3 overflow-hidden rounded-3xl border border-white/10 p-4 shadow-2xl shadow-black/40">
            <div
              ref={listRef}
              className="scrollbar flex-1 space-y-3 overflow-y-auto rounded-2xl bg-black/20 p-4"
            >
              <AnimatePresence>
                {messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, translateY: 8 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    exit={{ opacity: 0, translateY: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                  >
                    <ChatBubble message={m} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 shadow-inner shadow-black/20">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/30 px-4 py-3 focus-within:border-accent/60 focus-within:shadow-glow">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="和示例助手聊点什么..."
                  className="scrollbar min-h-[64px] flex-1 resize-none bg-transparent text-sm leading-relaxed outline-none placeholder:text-gray-500"
                />
                <button
                  onClick={handleSend}
                  disabled={disabled}
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-full transition shadow-lg shadow-accent/40",
                    disabled
                      ? "cursor-not-allowed bg-gray-700 text-gray-400"
                      : "bg-accent text-white hover:scale-105"
                  )}
                >
                  {streamingId ? <Loader2 className="animate-spin" size={18} /> : <ArrowUpRight size={18} />}
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-400">Shift+Enter 换行，Enter 发送</p>
            </div>
          </div>

          <aside className="glass flex flex-col gap-3 rounded-3xl border border-white/10 p-4 shadow-xl">
            <p className="text-sm text-gray-200">试试这些提示：</p>
            <div className="grid gap-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => setInput(s)}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm text-gray-100 transition hover:border-accent/60 hover:bg-accent/10"
                >
                  <span>{s}</span>
                  <ArrowUpRight size={16} className="text-accent" />
                </button>
              ))}
            </div>
            <div className="mt-auto rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm text-accent-foreground">
              <p className="font-semibold text-accent">设计亮点</p>
              <ul className="mt-2 space-y-1 text-gray-100">
                <li>· 玻璃拟态与光晕背景</li>
                <li>· 消息流动感动画</li>
                <li>· Lucide 图标点缀</li>
                <li>· 多会话独立切换</li>
              </ul>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
