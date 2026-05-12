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

function createDefaultConversation(): Conversation {
  return {
    id: crypto.randomUUID(),
    title: "新对话",
    messages: [{ ...WELCOME_MESSAGE }],
    createdAt: Date.now(),
  };
}

type State = {
  conversations: Conversation[];
  activeConversationId: string;
  input: string;
  streamingId?: string;
  streamingConversationId?: string;
};

type Actions = {
  setInput: (v: string) => void;
  sendMessage: (content: string) => Promise<void>;
  appendToken: (messageId: string, conversationId: string, chunk: string) => void;
  finishStream: (messageId: string, conversationId: string) => void;
  createConversation: () => void;
  selectConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  resetCurrentConversation: () => void;
};

export const useChatStore = create<State & Actions>((set, get) => {
  const defaultConv = createDefaultConversation();

  return {
    conversations: [defaultConv],
    activeConversationId: defaultConv.id,
    input: "",
    streamingId: undefined,

    setInput: (v) => set({ input: v }),

    sendMessage: async (content: string) => {
      const userId = crypto.randomUUID();
      const streamId = crypto.randomUUID();
      const userMsg = { id: userId, role: "user" as const, content };
      const assistMsg = { id: streamId, role: "assistant" as const, content: "", pending: true };
      const conversationId = get().activeConversationId;

      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                title: c.messages.length <= 1 ? content.slice(0, 20) : c.title,
                messages: [...c.messages, userMsg, assistMsg],
              }
            : c
        ),
        input: "",
        streamingId: streamId,
        streamingConversationId: conversationId,
      }));

      const currentConv = get().conversations.find((c) => c.id === conversationId);
      if (!currentConv) return;

      const res = await fetch("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          messages: [...currentConv.messages, userMsg].map(({ role, content }) => ({ role, content })),
        }),
      });

      const reader = res.body?.getReader();
      if (!reader) {
        set((state) => ({
          conversations: state.conversations.map((c) =>
            c.id === conversationId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === streamId ? { ...m, pending: false, content: "响应失败，请重试。" } : m
                  ),
                }
              : c
          ),
          streamingId: undefined,
          streamingConversationId: undefined,
        }));
        return;
      }

      const decoder = new TextDecoder();
      let done = false;
      while (!done) {
        const { value, done: end } = await reader.read();
        if (value) {
          const chunk = decoder.decode(value, { stream: !end });
          get().appendToken(streamId, conversationId, chunk);
        }
        done = end;
      }
      get().finishStream(streamId, conversationId);
    },

    appendToken: (messageId, conversationId, chunk) =>
      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === messageId ? { ...m, content: `${m.content}${chunk}` } : m
                ),
              }
            : c
        ),
      })),

    finishStream: (messageId, conversationId) =>
      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                messages: c.messages.map((m) => (m.id === messageId ? { ...m, pending: false } : m)),
              }
            : c
        ),
        streamingId: undefined,
        streamingConversationId: undefined,
      })),

    createConversation: () => {
      const newConv = createDefaultConversation();
      set((state) => ({
        conversations: [newConv, ...state.conversations],
        activeConversationId: newConv.id,
        input: "",
        streamingId: undefined,
      }));
    },

    selectConversation: (id) => {
      set((state) => ({
        activeConversationId: id,
        input: "",
        streamingId: undefined,
      }));
    },

    deleteConversation: (id) => {
      set((state) => {
        const remaining = state.conversations.filter((c) => c.id !== id);
        if (remaining.length === 0) {
          const newConv = createDefaultConversation();
          return {
            conversations: [newConv],
            activeConversationId: newConv.id,
            input: "",
            streamingId: undefined,
          };
        }
        return {
          conversations: remaining,
          activeConversationId:
            state.activeConversationId === id ? remaining[0].id : state.activeConversationId,
          input: "",
          streamingId: undefined,
        };
      });
    },

    resetCurrentConversation: () => {
      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === state.activeConversationId
            ? {
                ...c,
                title: "新对话",
                messages: [{ ...WELCOME_MESSAGE }],
              }
            : c
        ),
        input: "",
        streamingId: undefined,
      }));
    },
  };
});
