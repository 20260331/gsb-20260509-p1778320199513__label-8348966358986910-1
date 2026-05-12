import { create } from "zustand";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
};

export type Conversation = {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: number;
};

const WELCOME_MESSAGE: ChatMessage = {
  id: "assistant-welcome",
  role: "assistant",
  content: "你好，我是示例助手。可以问我任何问题，或描述你希望的动效。",
};

type State = {
  conversations: Conversation[];
  activeConversationId: string;
  input: string;
  streamingId?: string;
};

type Actions = {
  createConversation: () => void;
  switchConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  setInput: (v: string) => void;
  sendMessage: (content: string) => Promise<void>;
  appendToken: (conversationId: string, id: string, chunk: string) => void;
  finishStream: (conversationId: string, id: string) => void;
};

function generateTitle(content: string): string {
  return content.length > 20 ? content.slice(0, 17) + "..." : content;
}

export const useChatStore = create<State & Actions>((set, get) => {
  const defaultId = crypto.randomUUID();
  return {
    conversations: [
      {
        id: defaultId,
        title: "新对话",
        messages: [WELCOME_MESSAGE],
        createdAt: Date.now(),
      },
    ],
    activeConversationId: defaultId,
    input: "",
    streamingId: undefined,

    createConversation: () => {
      const id = crypto.randomUUID();
      set((state) => ({
        conversations: [
          {
            id,
            title: "新对话",
            messages: [WELCOME_MESSAGE],
            createdAt: Date.now(),
          },
          ...state.conversations,
        ],
        activeConversationId: id,
        input: "",
        streamingId: undefined,
      }));
    },

    switchConversation: (id: string) => {
      set({ activeConversationId: id, input: "", streamingId: undefined });
    },

    deleteConversation: (id: string) => {
      set((state) => {
        const filtered = state.conversations.filter((c) => c.id !== id);
        if (filtered.length === 0) {
          const newId = crypto.randomUUID();
          return {
            conversations: [{ id: newId, title: "新对话", messages: [WELCOME_MESSAGE], createdAt: Date.now() }],
            activeConversationId: newId,
          };
        }
        const nextActive =
          state.activeConversationId === id ? filtered[0].id : state.activeConversationId;
        return { conversations: filtered, activeConversationId: nextActive };
      });
    },

    setInput: (v) => set({ input: v }),

    sendMessage: async (content: string) => {
      const { activeConversationId } = get();
      const userId = crypto.randomUUID();
      const streamId = crypto.randomUUID();
      const userMsg = { id: userId, role: "user" as const, content };
      const assistMsg = { id: streamId, role: "assistant" as const, content: "", pending: true };

      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === activeConversationId
            ? {
                ...c,
                title: c.messages.length <= 1 ? generateTitle(content) : c.title,
                messages: [...c.messages, userMsg, assistMsg],
              }
            : c
        ),
        input: "",
        streamingId: streamId,
      }));

      const currentMessages = get().conversations.find((c) => c.id === activeConversationId)?.messages ?? [];
      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          messages: [...currentMessages, userMsg]
            .filter((m) => !m.pending)
            .map(({ role, content }) => ({ role, content })),
        }),
      });

      const reader = res.body?.getReader();
      if (!reader) {
        get().finishStream(activeConversationId, streamId);
        return;
      }

      const decoder = new TextDecoder();
      let done = false;
      while (!done) {
        const { value, done: end } = await reader.read();
        if (value) {
          const chunk = decoder.decode(value, { stream: !end });
          get().appendToken(activeConversationId, streamId, chunk);
        }
        done = end;
      }
      get().finishStream(activeConversationId, streamId);
    },

    appendToken: (conversationId, id, chunk) =>
      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === conversationId
            ? { ...c, messages: c.messages.map((m) => (m.id === id ? { ...m, content: `${m.content}${chunk}` } : m)) }
            : c
        ),
      })),

    finishStream: (conversationId, id) =>
      set((state) => ({
        conversations: state.conversations.map((c) => {
          if (c.id !== conversationId) return c;
          const updated = c.messages.map((m) =>
            m.id === id ? { ...m, pending: false, content: m.content || "响应失败，请重试。" } : m
          );
          return { ...c, messages: updated };
        }),
        streamingId: undefined,
      })),
  };
});

export function useCurrentMessages(): ChatMessage[] {
  return useChatStore(
    (s) => s.conversations.find((c) => c.id === s.activeConversationId)?.messages ?? []
  );
}
