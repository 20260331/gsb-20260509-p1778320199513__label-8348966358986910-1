import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ChatGPT 风格 Demo",
  description: "Next.js + Tailwind + Zustand 聊天体验",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="bg-surface text-white">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
