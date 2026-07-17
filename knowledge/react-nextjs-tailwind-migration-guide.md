# React 19 + Next.js 16 + Tailwind CSS — 从旧到新：迁移实战学习指南

> 本文档基于 HR RAG 项目从 `React 18 + Vite 5 + CSS Modules` 迁移至 `React 19 + Next.js 16 (App Router) + Tailwind CSS` 的真实经历编写。
> 每节均包含：概念解释 → 旧代码 → 新代码 → 项目中的具体文件 → 面试考点。

---

## 目录

1. [React 19：新特性与项目实践](#1-react-19新特性与项目实践)
2. [Next.js 16 App Router：从 SPA 到混合渲染](#2-nextjs-16-app-router从-spa-到混合渲染)
3. [Tailwind CSS：从 CSS Modules 到 Utility-First](#3-tailwind-css从-css-modules-到-utility-first)
4. [三者协同：项目架构全景](#4-三者协同项目架构全景)
5. [常见面试问题](#5-常见面试问题)

---

## 1. React 19：新特性与项目实践

### 1.1 React 18 → 19 核心变化速览

| 特性               | React 18                | React 19                    | 本项目是否使用        |
| ------------------ | ----------------------- | --------------------------- | --------------------- |
| 并发渲染           | Suspense 基础支持       | Suspense 增强 + `use()`     | 部分（Suspense）      |
| Hooks 规则         | useState / useEffect 等 | 不变，完全兼容              | ✅ 大量使用           |
| Class 组件         | 支持                    | 继续支持（无 break change） | 已迁移到 error.tsx    |
| `createPortal`     | 支持                    | 支持                        | ✅ RetrievalPanel     |
| `forwardRef`       | 单独 API                | `ref` 作为 prop             | 未使用                |
| **React Compiler** | 无                      | 可选启用（自动 memo）       | 未使用                |
| Server Actions     | 无                      | 内置支持                    | 未使用（纯客户端）    |
| Hydration          | —                       | 更好的错误提示              | ✅ 已处理 ThemeToggle |
| `use()` Hook       | 无                      | 可直接读取 Promise/Context  | 未使用                |

#### 关键结论

现有的 React 18 代码（hooks、context、portal）**100% 兼容 React 19**，无需任何改动。唯一需要留意的是 hydration 相关的问题（见下文）。

> **面试考点：** "React 19 相对于 18 有哪些非破坏性变化？项目的旧代码需要全部重写吗？"

### 1.2 TypeScript 类型包升级

旧配置（React 18）：

```json
{
  "@types/react": "^18.3.0",
  "@types/react-dom": "^18.3.0"
}
```

新配置（React 19）：

```json
{
  "@types/react": "^19.0.0",
  "@types/react-dom": "^19.0.0"
}
```

**注意：** `@types/react@^19.0.0` 移除了某些已废弃的类型。构建时若出现类型错误，按提示修复即可。

### 1.3 Hydration 问题及其解决（项目实战重点）

**问题现象：** ThemeToggle 在服务端渲染 "◐"（system），客户端因 localStorage 有值渲染 "☾"（dark），React 报 hydration mismatch。

**根因：** 服务端无法访问 `localStorage` 和 `window`，初始状态在服务端和客户端不一致。

**解决方案 1 — mounted 状态模式（本项目采用）：**

```tsx
export const ThemeToggle: FC = () => {
  const { mode, setMode } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <button>
      {mounted ? MODE_ICONS[mode] : '◐'} {/* hydration 期间固定显示 ◐ */}
    </button>
  );
};
```

**原理：**

1. 服务端渲染：`mounted = false`，渲染 `◐`（固定值）
2. Hydration：React 匹配服务端 HTML ← `mounted = false`，也渲染 `◐` → **匹配成功 ✅**
3. Hydration 后：`useEffect` 触发 `mounted = true`，切换到实际图标

**解决方案 2 — suppressHydrationWarning（备选）：**

```tsx
<button suppressHydrationWarning>{MODE_ICONS[mode]}</button>
```

适用于不重要的文本差异（如 ICON），生产环境下无影响。

> **面试考点：** "服务端渲染（SSR）时如何处理 localStorage 相关的 hydration mismatch？"

**项目文件：** `src/components/Theme/ThemeToggle.tsx`

---

## 2. Next.js 16 App Router：从 SPA 到混合渲染

### 2.1 为什么选择 App Router？

| 对比项            | Pages Router（旧）       | App Router（新）                      |
| ----------------- | ------------------------ | ------------------------------------- |
| 路由定义          | `pages/xxx.tsx` 文件系统 | `app/xxx/page.tsx` 文件系统           |
| 布局              | 无原生布局 \| 手动嵌套   | `layout.tsx` 原生嵌套                 |
| 渲染策略          | 固定（SSR / SSG）        | 每页可配（SSG / ISR / SSR / Dynamic） |
| Server Components | 无                       | 支持                                  |
| 路由组            | 无                       | `(group)` 共享布局                    |
| 并行路由          | 无                       | 支持                                  |
| 中间件            | 无                       | `middleware.ts`                       |
| 加载状态          | 手动实现                 | `loading.tsx` 自动 Suspense           |
| 错误边界          | 手动实现                 | `error.tsx` 自动 Error Boundary       |

### 2.2 本项目目录结构（App Router 实战）

```
src/app/
├── layout.tsx              ← 根布局（html, body, Providers）
├── page.tsx                ← / → 重定向到 /chat
├── not-found.tsx           ← 404 页面
├── error.tsx               ← 全局错误边界
├── loading.tsx             ← 全局加载状态
├── globals.css             ← Tailwind + 主题 CSS 变量
├── login/
│   └── page.tsx            ← SSG（纯静态表单）
└── (authenticated)/        ← 路由组：需要认证
    ├── layout.tsx           ← Navbar + Sidebar + auth guard
    ├── loading.tsx
    ├── chat/page.tsx        ← Static shell + Client-side SSE
    ├── documents/page.tsx   ← ISR revalidate: 60
    ├── evaluation/page.tsx  ← ISR revalidate: 300
    └── profile/page.tsx     ← SSR force-dynamic
```

### 2.3 核心概念详解

#### 2.3.1 Layout 嵌套（Root Layout + Route Group Layout）

**根布局（Root Layout）：**

```tsx
// src/app/layout.tsx （Server Component）
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
            var m = localStorage.getItem('hr_rag_theme') || 'system';
            var r = m === 'system'
              ? (window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')
              : m;
            document.documentElement.classList.add(r);
            document.documentElement.setAttribute('data-theme', r);
          })()`,
          }}
        />
      </head>
      <body className="font-sans bg-bg-primary text-text-primary m-0">
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**路由组（Route Group） `(authenticated)`：**
`(authenticated)` 目录名带 `()` 表示它是**路由组**，不参与 URL 路径。

- 它的 `layout.tsx` 只对该组内的页面生效（/chat, /documents, /profile, /evaluation）
- 组外的 `/login` 不共享该布局（也不需要 Navbar 和 Sidebar）

#### 2.3.2 服务端 Wrapper 模式（Server Component Wrapper）

**问题：** `'use client'` 页面无法直接导出路由配置（如 `revalidate` / `dynamic`）。

**解决方案：** 创建轻量的 Server Component wrapper，导出路由配置，渲染 Client Component。

```
documents/
├── page.tsx       ← Server Component（导出 revalidate: 60）
└── _client.tsx    ← Client Component（'use client'，实际业务逻辑）
```

```tsx
// page.tsx（Server Component Wrapper）
export const revalidate = 60; // ← 只有 Server Component 可以导出
import DocumentPage from './_client';
export default DocumentPage;
```

```tsx
// _client.tsx（Client Component）
'use client';
// ... 所有客户端逻辑 ...
```

**项目文件：** `src/app/(authenticated)/documents/page.tsx` + `_client.tsx`

> **面试考点：** "如何在 App Router 中为 `'use client'` 页面配置 ISR/SSR？"

### 2.4 混合渲染策略详解

#### 2.4.1 SSG（Static Site Generation）

**原理：** 构建时生成静态 HTML，部署后直接复用。

**适用：** `/login` — 无动态数据，纯静态表单。

**实现：** Next.js 默认行为，无需任何配置。

```tsx
// src/app/login/page.tsx
'use client';
// 不需要 export const revalidate 或 dynamic → 默认 SSG
```

#### 2.4.2 ISR（Incremental Static Regeneration）

**原理：** 构建时生成静态 HTML，首次请求后缓存；超过 revalidate 时间后，下次请求触发重新生成。

```
首次请求 ─→ 构建 HTML → 缓存
                           ↓
下次请求 ─→ 还在 revalidate 时间内？─→ 返回缓存（瞬时）
           ↓               ↑
           否               ↓
        重新生成 HTML ───────→ 替换缓存
```

**适用：** `/documents`（revalidate: 60s）、`/evaluation`（revalidate: 300s）

```tsx
// documents/page.tsx (Server Component Wrapper)
export const revalidate = 60;
```

```
Route (app)           Revalidate  Expire
┌ ○ /documents                1m      1y
└ ○ /evaluation               5m      1y
```

#### 2.4.3 SSR（Server-Side Rendering）

**原理：** 每次请求都在服务端渲染，生成新鲜 HTML。

**适用：** `/profile` — 用户画像数据高度个性化。

```tsx
// profile/page.tsx (Server Component Wrapper)
export const dynamic = 'force-dynamic';
```

```
Route (app)           Rendering
└ ƒ /profile          ○ → ƒ
```

> **面试考点：** "SSG、ISR、SSR 三种渲染策略的区别是什么？分别在什么场景下使用？"

### 2.5 Server Components vs Client Components

|          | Server Component      | Client Component         |
| -------- | --------------------- | ------------------------ |
| 标记     | 无（默认）            | `'use client'`           |
| 运行位置 | 服务端                | 浏览器                   |
| Hooks    | ❌                    | ✅                       |
| State    | ❌                    | ✅                       |
| Effect   | ❌                    | ✅                       |
| 事件监听 | ❌                    | ✅                       |
| API 调用 | ✅ 直接在组件中 fetch | ✅ 通过 useEffect / 事件 |
| 渲染性能 | 不影响 JS bundle      | 发送 JS 到客户端         |

**本项目划分策略：**

- `layout.tsx`（根布局）→ Server Component
- `page.tsx`（服务端 wrapper）→ Server Component
- `_client.tsx`（业务逻辑）→ Client Component
- 页面组件 + hooks + context → Client Component

### 2.6 Middleware（路由守卫）

```tsx
// src/middleware.ts
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
```

**本项目实现：** 当前为 pass-through，认证由客户端 `AuthenticatedLayoutInner` 的 `useEffect` 处理。未来可升级为 cookie-based JWT 验证。

**注意：** Next.js 16 已废弃 `middleware.ts` 文件约定，建议改用 `proxy` 模式。当前保留但不影响功能。

### 2.7 关键迁移经验总结

| 挑战                          | 解决方法                                   | 项目文件                                  |
| ----------------------------- | ------------------------------------------ | ----------------------------------------- |
| 路由从集中式 → 文件系统       | App Router 自动路由匹配                    | `src/app/**/page.tsx`                     |
| Layout 共享                   | Route Group `(authenticated)` + layout.tsx | `src/app/(authenticated)/layout.tsx`      |
| 状态共享（layout ↔ page）     | ConversationProvider Context               | `src/providers/ConversationProvider.tsx`  |
| `'use client'` 页面的路由配置 | Server Component Wrapper 模式              | `documents/page.tsx` + `_client.tsx`      |
| Hooks 必须在早于 early return | 将所有 hooks 移到组件顶部                  | `(authenticated)/layout.tsx`              |
| 认证 vs 未认证页面            | Route Group + auth guard                   | `(authenticated)/layout.tsx` + auth guard |

> **面试考点：** "App Router 中 Layout 和 Page 如何共享状态？如何在 `'use client'` 约束下使用 ISR？"

---

## 3. Tailwind CSS：从 CSS Modules 到 Utility-First

### 3.1 为什么迁移到 Tailwind？

| 对比项   | CSS Modules                  | Tailwind CSS                  |
| -------- | ---------------------------- | ----------------------------- |
| 文件数   | 19 个 `.module.css`          | 0 个独立 CSS 文件             |
| 命名     | 哈希化 + JavaScript 对象     | 原子化 class                  |
| 主题变量 | 手动管理 `var(--xxx)`        | `tailwind.config.ts` 集中映射 |
| 深色模式 | `[data-theme='dark']` 选择器 | `dark:` 前缀 + `class` 策略   |
| 响应式   | `@media` 查询分散在各文件    | `sm:`、`md:`、`lg:` 前缀      |
| 构建     | 需要 CSS Modules loader      | PostCSS 插件处理              |
| 组件复用 | `composes` / 重复类名        | `@apply` / 通用 utility       |

### 3.2 Tailwind 配置与 CSS 变量集成

```ts
// tailwind.config.ts
export default {
  darkMode: 'class', // ← 使用 class 控制深色模式
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': 'var(--bg-primary)', // ← 映射到 CSS 变量
        'bg-secondary': 'var(--bg-secondary)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        accent: 'var(--accent-color)',
        'accent-hover': 'var(--accent-hover)',
        error: 'var(--error-color)',
        success: 'var(--success-color)',
        warning: 'var(--warning-color)',
        'card-bg': 'var(--card-bg)',
        'skeleton-bg': 'var(--skeleton-bg)',
        'hover-bg': 'var(--hover-bg)',
        // ...
      },
    },
  },
};
```

**项目文件：** `apps/web/tailwind.config.ts`

### 3.3 深色模式集成

**旧方案（CSS Modules）：**

```css
[data-theme='dark'] .wrapper {
  background: #121212;
}
```

**新方案（Tailwind + class 策略）：**

```tsx
<div className="bg-bg-primary dark:bg-[#121212]">
```

**本项目方案：** 通过 CSS 变量 + class 策略实现。

- 主题切换时：`ThemeProvider` 给 `<html>` 添加 `dark` class
- Tailwind 的 `dark:` 前缀自动识别 `.dark` class
- CSS 变量在 `.dark` 选择器下切换值

**项目文件：** `src/providers/ThemeProvider.tsx` + `src/app/globals.css`

### 3.4 从 CSS Modules 到 Tailwind 迁移示例

**旧代码（CSS Modules）：**

```tsx
import styles from './ChatMessage.module.css';

return (
  <div className={styles.userRow}>
    <div className={styles.userBubble}>
      <p className={styles.messageText}>{content}</p>
    </div>
  </div>
);
```

```css
.userRow {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
  padding: 0 16px;
}
.userBubble {
  max-width: 70%;
  background: var(--user-message-bg);
  color: var(--user-message-text);
  border-radius: 16px 4px 16px 16px;
  padding: 12px 16px;
}
.messageText {
  margin: 0;
  line-height: 1.6;
}
```

**新代码（Tailwind）：**

```tsx
return (
  <div className="flex justify-end mb-4 px-4">
    <div className="max-w-[70%] bg-user-message-bg text-user-message-text rounded-[16px_4px_16px_16px] px-4 py-3">
      <p className="m-0 leading-relaxed break-words">{content}</p>
    </div>
  </div>
);
```

### 3.5 项目中常用的 Tailwind 模式

**布局类：**

```tsx
<div className="flex flex-col flex-1 h-screen overflow-hidden">
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
```

**卡片类：**

```tsx
<div className="bg-card-bg border border-border-color rounded-xl shadow p-5">
```

**按钮类：**

```tsx
<button className="px-4 py-2 bg-accent text-white rounded-lg hover:bg-accent-hover disabled:opacity-50">
```

**状态文本：**

```tsx
<span className="text-success">余额充足</span>
<span className="text-warning">即将用尽</span>
<span className="text-error">已用完</span>
```

**自定义圆角 / 特殊值：**

```tsx
<div className="rounded-[16px_4px_16px_16px]">  // 任意值语法
<div className="shadow-[0_0_0_2px_var(--accent-color)]">
```

### 3.6 响应式设计

```tsx
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
<div className="max-sm:flex-col max-sm:text-center">
<div className="hidden sm:inline">  {/* 小屏隐藏 */}
```

| 前缀      | 说明     |
| --------- | -------- |
| `sm:`     | ≥ 640px  |
| `md:`     | ≥ 768px  |
| `lg:`     | ≥ 1024px |
| `xl:`     | ≥ 1280px |
| `max-sm:` | < 640px  |
| `max-md:` | < 768px  |

**项目文件：** 全部 18 个组件文件（`src/components/**/*.tsx`）

> **面试考点：** "Tailwind 的 `darkMode: 'class'` 和 `darkMode: 'media'` 有什么区别？为什么本项目选择 'class'？"
> "Tailwind CSS 如何处理深色模式下的颜色变化？CSS 变量在其中扮演什么角色？"

---

## 4. 三者协同：项目架构全景

### 4.1 组件树（Component Tree）

```
<RootLayout>                     ← Server Component, app/layout.tsx
  <ThemeProvider>                 ← Client Provider ('use client')
    <AuthProvider>                ← Client Provider ('use client')
      <html><body>

        {/* /login */}
        /login → <LoginPage />   ← Client Component, SSG

        {/* /chat|documents|profile|evaluation */}
        (authenticated) →         ← Route Group
          <ConversationProvider>  ← Client Provider
            <AuthGuard>           ← useAuth() → if !auth → redirect /login
              <Navbar />          ← Client Component (Tailwind)
              <Sidebar />         ← Client Component (Tailwind, only on /chat)
              <main>
                <Suspense>
                  {children}      ← 页面内容
                    /chat          → Server Wrapper (Static) + Client (SSE)
                    /documents     → Server Wrapper (ISR 60s) + Client
                    /evaluation    → Server Wrapper (ISR 300s) + Client
                    /profile       → Server Wrapper (SSR) + Client
                </Suspense>
              </main>
            </AuthGuard>
          </ConversationProvider>
      </body></html>
```

### 4.2 数据流

```
┌──────────────────────────────────────────────┐
│ Server Component（page.tsx wrapper）          │
│  - exports revalidate / dynamic              │
│  - imports and renders _client.tsx           │
└──────────────────┬───────────────────────────┘
                   │ passes no props
┌──────────────────▼───────────────────────────┐
│ Client Component（_client.tsx）               │
│  - useState / useEffect / Context            │
│  - apiClient('/api/xxx') → fetch             │
│  - SSE streamAsk('/api/ask')                 │
│  - Tailwind utility classes                  │
└──────────────────┬───────────────────────────┘
                   │ fetch('/api/*')
┌──────────────────▼───────────────────────────┐
│ next.config.ts rewrites                      │
│  /api/* → http://localhost:3000/api/*        │
└──────────────────┬───────────────────────────┘
                   │
┌──────────────────▼───────────────────────────┐
│ NestJS 11 Backend（无改动）                   │
└──────────────────────────────────────────────┘
```

### 4.3 核心文件一览

| 文件                                     | 功能                                 | 相关技术                                |
| ---------------------------------------- | ------------------------------------ | --------------------------------------- |
| `src/app/layout.tsx`                     | 根布局 + Providers + 主题内联 script | Next.js Layout + React Context          |
| `src/app/(authenticated)/layout.tsx`     | 认证布局 + auth guard                | Next.js Layout + React Hooks + Tailwind |
| `src/providers/ConversationProvider.tsx` | 对话状态共享                         | React Context + hooks                   |
| `src/providers/ThemeProvider.tsx`        | 主题切换（class-based）              | React Context + Tailwind darkMode       |
| `src/middleware.ts`                      | 路由守卫                             | Next.js Middleware                      |
| `src/lib/api-client.ts`                  | fetch 封装                           | 原生 fetch API                          |
| `src/components/*/*.tsx`                 | 18 个 Tailwind 组件                  | React + Tailwind                        |

---

## 5. 常见面试问题

### 5.1 React 19 相关

**Q1: React 19 相比 React 18 有哪些主要变化？项目从 18 升级到 19 需要做什么？**

A: React 19 是**完全向后兼容**的升级。主要变化：

- 新 `use()` Hook（可读取 Promise / Context）
- Suspense 改进
- Server Actions 内置支持
- React Compiler（可选自动 memo）
- 升级只需要：`npm install react@^19 react-dom@^19` + 更新 `@types/react` 到 v19
- 旧版 class component、hooks、portal、context 全部兼容

**Q2: 项目中的 React 18 代码（ErrorBoundary class component、createPortal、React Query v5）在 React 19 下会有问题吗？**

A: 全部兼容。ErrorBoundary 的 `getDerivedStateFromError` 和 `componentDidCatch` 在 React 19 中继续工作。createPortal、React Query v5 也同时支持 React 18/19。

**Q3: 什么是 hydration mismatch？项目中的 ThemeToggle 是如何解决的？**

A: 见本文 1.3 节。核心问题是服务端无法访问 `localStorage`，导致服务端和客户端初始渲染不一致。解决方案是 "mounted 状态模式"：hydration 期间渲染固定占位符，hydration 完成后才读取客户端状态。

**Q4: React Server Components（RSC）和 Client Components 的区别是什么？**

A: 见本文 2.5 节。RSC 在服务端运行，无 hooks/state/events，不发送 JS bundle；Client Component 在浏览器运行，支持完整 React 特性。

### 5.2 Next.js 16 (App Router) 相关

**Q5: App Router 和 Pages Router 的核心区别是什么？**

A: App Router 原生支持 layout 嵌套、Server Components、路由组、加载/错误边界文件、ISR/SSR/SSG 每页配置。Pages Router 依赖手动实现这些。

**Q6: 项目中如何为不同页面配置不同的渲染策略（SSG / ISR / SSR）？**

A: 通过 Server Component Wrapper 模式。`page.tsx`（Server Component）导出 `revalidate` 或 `dynamic` 配置，`_client.tsx` 处理客户端交互逻辑。

**Q7: Route Group（路由组）是什么？项目中 `(authenticated)` 的作用是什么？**

A: 路由组用 `()` 命名，不影响 URL 路径。`(authenticated)/layout.tsx` 只为组内页面（/chat、/documents 等）提供 Navbar + Sidebar + auth guard，组外 `/login` 不共享。

**Q8: Layout 和 Page 之间如何共享状态？**

A: 通过 React Context。项目中创建 `ConversationProvider` 在 layout 中包裹 children，让 layout 和 page 都能访问 `activeConvId` 等状态。

**Q9: 为什么本项目使用 `addInitScript` 而非导航到 `/login` 来设置测试 token？**

A: 避免 LoginPage 的 auth redirect 引起导航竞态。`addInitScript` 在页面加载前注入 token，组件初始化时直接识别。

**Q10: 在 App Router 中如何处理 hydration？ThemeProvider 为什么要用 `suppressHydrationWarning`？**

A: 见 1.3 节。此外，根 layout 通过 `<html suppressHydrationWarning>` 配合内联 `<script>` 实现主题的即时切换。

### 5.3 Tailwind CSS 相关

**Q11: Tailwind 的 Utility-First 方法与传统 CSS Modules 相比有什么优缺点？**

A: 优点：减少 CSS 文件数量、命名约束、响应式及深色模式内置、CSS 变量统一管理。缺点：类名可能很长、需要学习 utility 名称、设计系统颗粒度。

**Q12: 项目中 CSS Modules 到 Tailwind 的具体迁移过程是怎样的？**

A: 删除 19 个 `.module.css` 文件。在 `tailwind.config.ts` 中将 CSS 变量映射为 Tailwind 颜色（`'bg-primary': 'var(--bg-primary)'`）。在组件中用 Tailwind class 替换 `styles.xxx`。

**Q13: 如何在 Tailwind 中实现深色模式？`darkMode: 'class'` 和 `darkMode: 'media'` 的区别？**

A: `'media'` 自动跟随系统偏好（用户无法手动切换）。`'class'` 通过给 `<html>` 添加 `.dark` 类控制，允许用户手动切换。

**Q14: 如何处理 Tailwind 中不支持的 CSS 特性（如 `rounded-[16px_4px_16px_16px]`）？**

A: 使用 Tailwind 的**任意值语法（Arbitrary Values）**：用 `[value]` 直接指定任意 CSS 值。

**Q15: CSS 变量如何与 Tailwind 配合工作？**

A: 在 `globals.css` 中定义 CSS 变量，在 `tailwind.config.ts` 的 `theme.extend.colors` 中映射。Tailwind class（如 `bg-bg-primary`）引用 CSS 变量。`.dark` 选择器下的 CSS 变量值自动切换到深色主题。

### 5.4 综合项目实战问题

**Q16: 从 Vite SPA 迁移到 Next.js App Router，最大的挑战是什么？**

A: 三大挑战：

1. **路由架构改变**：集中式 `react-router-dom` → 文件系统 App Router，需要重写所有路由逻辑
2. **CSS 体系更换**：CSS Modules → Tailwind，18 个组件 + 5 个页面的样式全部重写
3. **SSR 兼容性**：`localStorage` / `window` 在服务端不可用，需要 hydration 安全的模式
4. **API 请求层**：Axios 拦截器 → 原生 `fetch` 封装

**Q17: 如何在 Next.js 中处理只有客户端才能执行的操作（如 SSE streaming、localStorage、Date.now()）？**

A: 使用 `'use client'` 标记 + useEffect / useState。服务端渲染静态 shell，客户端 hydration 后执行实际逻辑。

**Q18: 迁移后部署架构有什么区别？**

A: Vite SPA 需要单独部署（Nginx / CDN），Next.js App 需要 Node.js 运行环境（Vercel / Docker）。旧架构 API 返回 `index.html` 实现 SPA fallback，新架构由 Next.js 自动处理。

**Q19: 项目中哪些文件是 "Server Component Wrapper" 模式？为什么要用这个模式？**

A: `documents/page.tsx`、`evaluation/page.tsx`、`profile/page.tsx`。因为 `'use client'` 组件不能导出路由配置（`revalidate` / `dynamic`），需要 Server Component 做 wrapper。

**Q20: 整体迁移规模有多大？**

A: 约 41 个旧文件被删除，48 个新文件被创建。包括 18 个 CSS Module → Tailwind，5 个页面重写，完整的 App Router 脚手架，Provider 体系重写，API 请求层替换等。
