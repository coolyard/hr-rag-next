# Migration Tasks — Vite → Next.js (App Router) + Tailwind CSS

## 依赖关系图

```
Phase 1 (骨架&配置)
  │
  ├── Phase 2 (Auth & Theme 基础设施)
  │     │
  │     └── Phase 3 (布局系统)
  │           │
  │           ├── Phase 4 (登录 & 评估页面) ── 简单页面，可并行
  │           ├── Phase 5 (文档页面 & 组件) ── 中等复杂度
  │           ├── Phase 6 (聊天页面 & 组件) ── 高复杂度 (SSE)
  │           └── Phase 7 (个人画像页面)     ── 最高复杂度 (668行)
  │                 │
  │                 └── Phase 8 (测试 & 清理) ── 所有阶段完成后
```

> 每个 Phase 完成后确认 `pnpm --filter web dev` 启动无报错，再进行下一阶段。

---

## Phase 1: 项目骨架 & 配置 (T-01)

- [ ] T-01-01: 安装 Next.js 15+ / Tailwind CSS / PostCSS 依赖
- [ ] T-01-02: 更新 `package.json` scripts（dev/build/start）
- [ ] T-01-02b: 升级 React 18 → 19（react@^19.0.0, react-dom@^19.0.0, @types/react@^19.0.0）
- [ ] T-01-03: 创建 `next.config.ts`（API rewrites 代理到 localhost:3000）
- [ ] T-01-04: 创建 `tailwind.config.ts`（darkMode: 'class', 主题变量映射）
- [ ] T-01-05: 创建 `postcss.config.js`
- [ ] T-01-06: 更新 `tsconfig.json`（Next.js 推荐配置 + paths 别名）
- [ ] T-01-07: 创建 `src/app/globals.css`（Tailwind directives + CSS 变量）
- [ ] T-01-08: 删除旧的 Vite 文件（index.html, vite.config.ts, tsconfig.node.json, vite-env.d.ts, variables.css）

**验收：** `pnpm --filter web dev` 启动无报错

---

## Phase 2: Auth & Theme 基础设施 (T-02)

- [ ] T-02-01: 创建 `src/lib/auth-context.ts`（从 context 迁移类型定义）
- [ ] T-02-02: 创建 `src/lib/theme-context.ts`（从 context 迁移类型定义）
- [ ] T-02-03: 创建 `src/providers/ThemeProvider.tsx`（'use client', SSR 安全）
- [ ] T-02-04: 创建 `src/providers/AuthProvider.tsx`（'use client', SSR 安全）
- [ ] T-02-05: 创建 `src/lib/api-client.ts`（原生 fetch 封装，替代 axios）
- [ ] T-02-06: 更新 `src/hooks/useAuth.ts`（调整 import 路径）
- [ ] T-02-07: 更新 `src/hooks/useTheme.ts`（调整 import 路径）
- [ ] T-02-08: 更新 `src/hooks/useConversations.ts`（替换 client.get 为 apiClient）
- [ ] T-02-09: 创建 `src/middleware.ts`（认证路由守卫）

**验收：** 启动无报错，middleware 正确拦截未认证请求

---

## Phase 3: 布局系统 (T-03)

- [ ] T-03-01: 创建 `src/app/layout.tsx`（根布局 + Providers + 主题内联 script）
- [ ] T-03-02: 创建 `src/app/page.tsx`（重定向 / → /chat）
- [ ] T-03-03: 创建 `src/app/not-found.tsx`（404 页面）
- [ ] T-03-04: 创建 `src/app/error.tsx`（错误边界）
- [ ] T-03-05: 创建 `src/app/loading.tsx`（全局加载状态）
- [ ] T-03-06: 创建 `src/app/(authenticated)/layout.tsx`（认证布局 + Sidebar）
- [ ] T-03-07: 创建 `src/app/(authenticated)/loading.tsx`
- [ ] T-03-08: 迁移 Navbar 组件（'use client', next/link, next/navigation, Tailwind）
- [ ] T-03-09: 迁移 Sidebar 组件（'use client', next/link, next/navigation, Tailwind）
- [ ] T-03-10: 删除 Navbar.module.css / Sidebar.module.css / PageSkeleton.module.css

**验收：** 访问 /login 无错误，/chat 被重定向到 /login

---

## Phase 4: 登录 & 评估页面 (T-04, T-05)

- [ ] T-04-01: 创建 `src/app/login/page.tsx`（'use client', next/navigation, Tailwind）
- [ ] T-04-02: 删除 `LoginPage.module.css`
- [ ] T-05-01: 创建 `src/app/(authenticated)/evaluation/page.tsx`（'use client', Tailwind）
- [ ] T-05-02: 删除 `EvaluationDashboard.module.css`

**验收：** 可登录 -> 重定向到 /chat；/evaluation 显示评估数据

---

## Phase 5: 文档页面 & 组件 (T-06)

- [ ] T-06-01: 创建 `src/app/(authenticated)/documents/page.tsx`（'use client', Tailwind）
- [ ] T-06-02: 删除 `DocumentPage.module.css`
- [ ] T-06-03: 迁移 DocumentCard 组件（Tailwind）
- [ ] T-06-04: 删除 `DocumentCard.module.css`
- [ ] T-06-05: 迁移 DocumentUploader 组件（Tailwind）
- [ ] T-06-06: 删除 `DocumentUploader.module.css`
- [ ] T-06-07: 迁移 DocumentViewer 组件（Tailwind）
- [ ] T-06-08: 删除 `DocumentViewer.module.css`

**验收：** 文档列表、上传、查看功能正常

---

## Phase 6: 聊天页面 & 组件 (T-07)

- [ ] T-07-01: 创建 `src/app/(authenticated)/chat/page.tsx`（'use client', useSearchParams, Tailwind）
- [ ] T-07-02: 删除 `ChatPage.module.css`
- [ ] T-07-03: 迁移 ChatMessage 组件（Tailwind）
- [ ] T-07-04: 删除 `ChatMessage.module.css`
- [ ] T-07-05: 迁移 ConfidenceBadge 组件（Tailwind）
- [ ] T-07-06: 删除 `ConfidenceBadge.module.css`
- [ ] T-07-07: 迁移 HallucinationWarning 组件（Tailwind）
- [ ] T-07-08: 删除 `HallucinationWarning.module.css`
- [ ] T-07-09: 迁移 RetrievalPanel 组件（Tailwind, createPortal SSR 安全）
- [ ] T-07-10: 删除 `RetrievalPanel.module.css`
- [ ] T-07-11: 迁移 ToolCallCard 组件（Tailwind）
- [ ] T-07-12: 删除 `ToolCallCard.module.css`
- [ ] T-07-13: 更新 Toast 工具函数（Tailwind 样式）

**验收：** 聊天界面正常，SSE streaming 工作，工具调用交互正常

---

## Phase 7: 个人画像页面 (T-08)

- [ ] T-08-01: 创建 `src/app/(authenticated)/profile/page.tsx`（'use client', Tailwind）
- [ ] T-08-02: 删除 `ProfilePage.module.css`

**验收：** 个人画像、日历、餐补数据正常显示

---

## Phase 8: 测试 & 清理 (T-09)

- [ ] T-09-01: 创建新的 `vitest.config.ts`（兼容 Next.js）
- [ ] T-09-02: 删除旧的 Vite + Context + 所有已迁移 CSS Module 文件
- [ ] T-09-03: 更新 `playwright.config.ts`（确认 baseURL）
- [ ] T-09-04: 更新根目录 `package.json` 脚本
- [ ] T-09-05: 运行 `pnpm --filter web test` 验证单元测试
- [ ] T-09-06: 运行 `pnpm --filter web build` 验证构建
- [ ] T-09-07: 检查项目无无效 import 和死代码

**验收：** 构建成功，测试通过，无死代码

