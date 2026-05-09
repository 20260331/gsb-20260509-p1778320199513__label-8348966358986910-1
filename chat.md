# 新增会话列表功能

> **Workspace:** d:\code\trae\gsb\20260509\B-76-代码生成-1\TestM_2

---

## User
现在系统只能维护单一对话，无法保存或切换历史会话。新增会话列表，支持创建、切换和删除独立会话。继续使用现有Zustand状态管理和TypeScript类型定义，不引入新第三方依赖。

## Assistant
我先来了解一下代码库，以便理解当前的结构、状态管理和类型。

现在我对代码库有了全面的了解。让我来规划并实现多会话功能。

开始重构 Zustand store，支持多会话管理。

Store 已重构完成。现在来改造页面 UI。

现在来验证构建。

Next build 需要安装额外包。让我直接用 TypeScript 编译器来做类型检查。

两个文件均无类型错误或诊断问题。

所有任务已完成，VS Code 诊断显示零错误。以下是改动摘要：

---

### 改动概览

**1. Zustand Store 重构** (`app/store/chat.ts`)

- 新增 `Conversation` 类型：包含 `id`、`title`、`messages`、`createdAt` 四个字段
- 状态从单一 `messages` 数组改为 `conversations: Conversation[]` + `activeConversationId: string`
- 新增三个动作：
  - **`createConversation`** — 创建新会话并自动切换，新会话插入列表顶部
  - **`switchConversation(id)`** — 切换到指定会话，重置输入框和流式状态
  - **`deleteConversation(id)`** — 删除指定会话；若删除的是当前活跃会话则自动切到第一个；若列表为空则自动新建一个默认会话
- `sendMessage` 在发送首条用户消息时自动根据内容生成会话标题（取前 20 字符）
- `appendToken` 和 `finishStream` 只操作当前活跃会话的消息
- 导出 `useCurrentMessages()` selector hook，供组件高效获取当前会话消息

**2. 页面 UI 改造** (`app/page.tsx`)

- 布局从 `md:grid-cols-[1.4fr_0.9fr]` 改为三栏 `md:grid-cols-[0.65fr_1.4fr_0.9fr]`
- 左侧新增**会话列表面板**：
  - 标题"会话列表" + 可滚动列表
  - 每个会话项显示 `MessageSquare` 图标 + 会话标题，当前活跃项高亮
  - 鼠标悬停时显示删除按钮（红色 Trash2 图标），点击可删除该会话
- 顶部 header 的"清空对话"按钮替换为"新建对话"按钮（Plus 图标）
- 右侧设计亮点更新为"多会话独立切换"
- 使用 `useCurrentMessages()` hook 获取当前会话的消息列表

## User
把切换会话时的回复归属绑定好，保证一条回复从发送到结束都只留在原来的会话里

## Assistant
问题分析得很准确。当前 `appendToken` 和 `finishStream` 用的是 `state.activeConversationId`，如果用户在流式回复过程中切换了会话，后续的 token 就会写入错误会话。需要把流式回复绑定到发起时的那个会话。

现在更新 `sendMessage`，以便传入 `conversationId`：

现在更新 `appendToken` 和 `finishStream`，使其使用显式的 `conversationId`，而不是 `state.activeConversationId`：

现在让我来验证诊断结果：

零错误。改动已完成，核心修改如下：

---

### 修复内容：流式回复绑定到发起时的会话

**问题**：`appendToken` 和 `finishStream` 内部用 `state.activeConversationId` 来定位目标会话。一旦用户在流式回复进行中切换了会话，后续的 token 片段就会写入新切换的会话，导致回复归属错误。

**修复**：`appendToken` 和 `finishStream` 的签名新增 `conversationId` 参数，由 `sendMessage` 在发起请求时捕获 `activeConversationId` 并一直传递到流结束：

- `appendToken(conversationId, id, chunk)` — 直接用传入的 `conversationId` 定位会话，不再依赖 `state.activeConversationId`
- `finishStream(conversationId, id)` — 同理，且在 `pending: false` 的同时检查 `content` 是否为空，空则显示"响应失败，请重试。"
- `sendMessage` 中，`activeConversationId` 在 `await` 之前被闭包捕获，后续所有 `get().appendToken(...)` 和 `get().finishStream(...)` 调用都传入这个捕获的值

这样无论用户在流式输出期间怎么切换会话，回复内容都只会写入最初发起提问的那个会话。

