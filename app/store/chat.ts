import { create } from "zustand";

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  pending?: boolean;
};

type State = {
  messages: ChatMessage[];
  input: string;
  streamingId?: string;
};

type Actions = {
  setInput: (v: string) => void;
  sendMessage: (content: string) => Promise<void>;
  appendToken: (id: string, chunk: string) => void;
  finishStream: (id: string) => void;
  reset: () => void;
};

export const useChatStore = create<State & Actions>((set, get) => ({
  messages: [
    {
      id: "assistant-welcome",
      role: "assistant",
      content: "你好，我是示例助手。可以问我任何问题，或描述你希望的动效。",
    },
  ],
  input: "",
  streamingId: undefined,

  setInput: (v) => set({ input: v }),

  sendMessage: async (content: string) => {
    const userId = crypto.randomUUID();
    const streamId = crypto.randomUUID();
    const userMsg = { id: userId, role: "user" as const, content };
    const assistMsg = { id: streamId, role: "assistant" as const, content: "", pending: true };

    set((state) => ({
      messages: [...state.messages, userMsg, assistMsg],
      input: "",
      streamingId: streamId,
    }));

    const res = await fetch("/api/chat", {
      method: "POST",
      body: JSON.stringify({ messages: [...get().messages, userMsg].map(({ role, content }) => ({ role, content })) }),
    });

    const reader = res.body?.getReader();
    if (!reader) {
      set((state) => ({
        messages: state.messages.map((m) =>
          m.id === streamId ? { ...m, pending: false, content: "响应失败，请重试。" } : m
        ),
        streamingId: undefined,
      }));
      return;
    }

    const decoder = new TextDecoder();
    let done = false;
    while (!done) {
      const { value, done: end } = await reader.read();
      if (value) {
        const chunk = decoder.decode(value, { stream: !end });
        get().appendToken(streamId, chunk);
      }
      done = end;
    }
    get().finishStream(streamId);
  },

  appendToken: (id, chunk) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, content: `${m.content}${chunk}` } : m
      ),
    })),

  finishStream: (id) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, pending: false } : m
      ),
      streamingId: undefined,
    })),

  reset: () =>
    set({
      messages: [
        {
          id: "assistant-welcome",
          role: "assistant",
          content: "你好，我是示例助手。可以问我任何问题，或描述你希望的动效。",
        },
      ],
      input: "",
      streamingId: undefined,
    }),
}));
