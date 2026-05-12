# ChatGPT 风格 Demo

基于 Next.js 15、React 19、TypeScript、Tailwind CSS、Zustand 与 Lucide 图标库的 ChatGPT 类聊天体验示例，内置流式回复与动效。

## 功能特点
- 玻璃拟态与光晕背景，现代简洁风格
- 消息逐条浮现动画，流式回复模拟
- 快捷提示、清空对话、Enter 发送/Shift+Enter 换行
- Zustand 管理会话，Lucide 图标点缀

## 项目结构
```
app/
  api/chat/route.ts   # 模拟流式回复的 API
  components/         # UI 组件（气泡等）
  lib/                # 工具函数
  store/              # Zustand 状态
  globals.css         # 全局样式与动效
  layout.tsx          # 根布局
  page.tsx            # 页面入口
tailwind.config.ts
next.config.js
package.json
```

## 本地运行
```bash
pnpm install
pnpm dev
```
访问 http://localhost:3000 即可体验。

## 部署
- 构建：`pnpm build`
- 生产启动：`pnpm start`
- 可部署至任意支持 Next.js 的平台（Vercel 等）。

## Docker 一键启动
```bash
docker compose up
```
启动后访问 http://localhost:3000
