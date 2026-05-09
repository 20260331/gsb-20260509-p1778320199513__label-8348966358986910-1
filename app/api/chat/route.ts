import { NextRequest } from "next/server";

const systemIntro =
  "You are a concise assistant. Reply in Chinese. Keep answers short. Add subtle warmth.";

export async function POST(req: NextRequest) {
  const { messages = [] } = (await req.json()) as {
    messages: { role: "user" | "assistant"; content: string }[];
  };

  const latest = messages.at(-1)?.content ?? "";
  const hint = latest.length > 120 ? "（精简要点）" : "";

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      const chunks = [
        systemIntro + "\n\n",
        `问题：${latest}\n`,
        `回答${hint}：`,
        ...mockAnswer(latest),
      ];
      let i = 0;
      const push = () => {
        if (i >= chunks.length) {
          controller.close();
          return;
        }
        controller.enqueue(encoder.encode(chunks[i]));
        i += 1;
        setTimeout(push, 80);
      };
      push();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache",
    },
  });
}

function mockAnswer(q: string) {
  const base =
    q.length < 8
      ? "这是一个示例回答，展示流式输出的效果。"
      : "这里是基于你输入的即时回复示例，包含流式分段输出，模拟思考停顿。";
  return base.split(/(?<=[。！？])/).filter(Boolean).map((s) => `${s}\n`);
}
