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
  streamingId?: string;
};

const createWelcomeMessages = (): ChatMessage[] => [
  {
    id: "assistant-welcome",
    role: "assistant",
    content: "你好，我是示例助手。可以问我任何问题，或描述你希望的动效。",
  },
];

const generateConversationTitle = (messages: ChatMessage[]): string => {
  const firstUserMessage = messages.find((m) => m.role === "user");
  if (firstUserMessage) {
    return firstUserMessage.content.slice(0, 20) + (firstUserMessage.content.length > 20 ? "..." : "");
  }
  return "新对话";
};

type State = {
  conversations: Conversation[];
  activeConversationId: string;
  input: string;
};

type Actions = {
  setInput: (v: string) => void;
  sendMessage: (content: string) => Promise<void>;
  appendToken: (conversationId: string, messageId: string, chunk: string) => void;
  finishStream: (conversationId: string, messageId: string) => void;
  createConversation: () => void;
  switchConversation: (id: string) => void;
  deleteConversation: (id: string) => void;
  getActiveConversation: () => Conversation | undefined;
};

const initialConversationId = crypto.randomUUID();

export const useChatStore = create<State & Actions>((set, get) => ({
  conversations: [
    {
      id: initialConversationId,
      title: "新对话",
      messages: createWelcomeMessages(),
      createdAt: Date.now(),
      streamingId: undefined,
    },
  ],
  activeConversationId: initialConversationId,
  input: "",

  getActiveConversation: () => {
    const { conversations, activeConversationId } = get();
    return conversations.find((c) => c.id === activeConversationId);
  },

  setInput: (v) => set({ input: v }),

  sendMessage: async (content: string) => {
    const userId = crypto.randomUUID();
    const streamId = crypto.randomUUID();
    const userMsg = { id: userId, role: "user" as const, content };
    const assistMsg = { id: streamId, role: "assistant" as const, content: "", pending: true };
    const activeId = get().activeConversationId;

    const currentConv = get().conversations.find((c) => c.id === activeId);
    const apiMessages = [...(currentConv?.messages || []), userMsg].map(({ role, content }) => ({
      role,
      content,
    }));

    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === activeId
          ? {
              ...c,
              messages: [...c.messages, userMsg, assistMsg],
              title: generateConversationTitle([...c.messages, userMsg]),
              streamingId: streamId,
            }
          : c
      ),
      input: "",
    }));

    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages: apiMessages }),
    });

    const reader = res.body?.getReader();
    if (!reader) {
      set((state) => ({
        conversations: state.conversations.map((c) =>
          c.id === activeId
            ? {
                ...c,
                messages: c.messages.map((m) =>
                  m.id === streamId ? { ...m, pending: false, content: "响应失败，请重试。" } : m
                ),
                streamingId: undefined,
              }
            : c
        ),
      }));
      return;
    }

    const decoder = new TextDecoder();
    let done = false;
    while (!done) {
      const { value, done: end } = await reader.read();
      if (value) {
        const chunk = decoder.decode(value, { stream: !end });
        get().appendToken(activeId, streamId, chunk);
      }
      done = end;
    }
    get().finishStream(activeId, streamId);
  },

  appendToken: (conversationId, messageId, chunk) =>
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

  finishStream: (conversationId, messageId) =>
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === conversationId
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, pending: false } : m
              ),
              streamingId: undefined,
            }
          : c
      ),
    })),

  createConversation: () => {
    const newId = crypto.randomUUID();
    set((state) => ({
      conversations: [
        {
          id: newId,
          title: "新对话",
          messages: createWelcomeMessages(),
          createdAt: Date.now(),
          streamingId: undefined,
        },
        ...state.conversations,
      ],
      activeConversationId: newId,
      input: "",
    }));
  },

  switchConversation: (id) => {
    set({
      activeConversationId: id,
      input: "",
    });
  },

  deleteConversation: (id) => {
    set((state) => {
      const remaining = state.conversations.filter((c) => c.id !== id);
      if (remaining.length === 0) {
        const newId = crypto.randomUUID();
        return {
          conversations: [
            {
              id: newId,
              title: "新对话",
              messages: createWelcomeMessages(),
              createdAt: Date.now(),
              streamingId: undefined,
            },
          ],
          activeConversationId: newId,
          input: "",
        };
      }
      return {
        conversations: remaining,
        activeConversationId: state.activeConversationId === id ? remaining[0].id : state.activeConversationId,
      };
    });
  },
}));
