import { cn } from "../lib/cn";
import { ChatMessage } from "../store/chat";
import { Bot, User } from "lucide-react";

type Props = {
  message: ChatMessage;
};

export function ChatBubble({ message }: Props) {
  const isUser = message.role === "user";
  return (
    <div
      className={cn(
        "flex gap-3 rounded-2xl px-4 py-3 glass shadow-glow transition-all duration-300",
        isUser ? "border border-accent/30 bg-panel" : "border border-white/5 bg-white/5"
      )}
    >
      <div
        className={cn(
          "mt-1 h-8 w-8 shrink-0 rounded-full grid place-items-center text-white",
          isUser ? "bg-accent" : "bg-white/10"
        )}
      >
        {isUser ? <User size={18} /> : <Bot size={18} />}
      </div>
      <div className="flex-1 whitespace-pre-wrap text-sm leading-relaxed text-gray-100">
        {message.content}
        {message.pending && (
          <span className="inline-flex items-center gap-1 pl-2 text-accent/80">
            <span className="h-2 w-2 animate-ping rounded-full bg-accent" />
            <span className="h-2 w-2 animate-ping rounded-full bg-accent delay-150" />
            <span className="h-2 w-2 animate-ping rounded-full bg-accent delay-300" />
          </span>
        )}
      </div>
    </div>
  );
}
