# Feature Spec：React + Vite → Next.js (App Router) + Tailwind CSS 迁移

> 本 Feature 将前端从 Vite + React Router SPA 迁移至 Next.js App Router 架构，
> 并引入 Tailwind CSS 替代 CSS Modules，实现 SSR/ISR/SSG 混合渲染策略。
>
> 对应模块：apps/web（纯前端改动，后端 apps/api 无需任何修改）

---

## 1. 需求背景与目标

### 1.1 背景

当前前端架构为单页应用（SPA），存在以下局限：

1. **无服务端渲染**：所有页面在客户端渲染，首屏加载慢，SEO/爬虫不可见
2. **无增量静态生成**：文档列表、评估数据等低频变化内容无法预渲染缓存
3. **CSS Modules 维护成本高**：19 个 `.module.css` 文件与组件分离，无 utility-first 工具类
4. **路由集中在单文件管理**：`App.tsx` 中集中定义路由，页面量增加后难以扩展
5. **无 Middleware**：认证校验、路由守卫缺乏服务端支持

### 1.2 目标

1. **迁移至 Next.js App Router**：文件系统路由、Server Components、布局嵌套
2. **实现混合渲染策略**：每个页面选择最合适的渲染模式
3. **引入 Tailwind CSS**：替换全部 18 个 CSS Module 文件 + 全局 variables.css
4. **保持全部现有功能**：登录、Chat (SSE streaming)、文档 CRUD、个人画像、评估看板
5. **后端零改动**：API 通过 `next.config.ts` rewrites 代理

### 1.3 渲染策略决策

| 页面 | 策略 | 理由 |
|------|------|------|
| `/login` | **SSG (static)** | 纯静态表单，无数据依赖 |
| `/chat` | **SSR shell + Client hydration** | 初始布局 SSR，对话 SSE 完全客户端 |
| `/documents` | **ISR (revalidate: 60)** | 文档数据低频变化 |
| `/profile` | **SSR (dynamic)** | 用户画像高度个性化 |
| `/evaluation` | **ISR (revalidate: 300)** | 评估按需运行，变化极少 |

### 1.4 不做

- 不改动 `apps/api` 后端的任何代码
- 不改动 E2E 测试逻辑（仅调整 baseURL 和 import 路径）
- 不添加新的 UI 功能（只做迁移，不做功能扩展）
- 不引入新的状态管理库（保留 React Context + hooks 模式）

---

## 2. 架构设计

### 2.1 目录结构（目标状态）

```
apps/web/src/
├── app/                          # App Router
│   ├── layout.tsx                # 根布局（html, body, Providers）
│   ├── page.tsx                  # / → redirect(/chat)
│   ├── not-found.tsx             # 404
│   ├── error.tsx                 # 全局错误
│   ├── global-error.tsx          # 根级别错误
│   ├── loading.tsx               # 全局加载
│   ├── login/
│   │   └── page.tsx              # SSG
│   ├── (authenticated)/          # 路由组：需要认证
│   │   ├── layout.tsx            # Navbar + auth guard
│   │   ├── loading.tsx           # 认证布局加载
│   │   ├── chat/
│   │   │   └── page.tsx          # SSR + Client
│   │   ├── documents/
│   │   │   └── page.tsx          # ISR (60s)
│   │   ├── profile/
│   │   │   └── page.tsx          # SSR (dynamic)
│   │   └── evaluation/
│   │       └── page.tsx          # ISR (300s)
│   └── globals.css               # Tailwind + 主题变量
├── components/                   # 共享 UI 组件
│   ├── Chat/                     # ChatMessage, ConfidenceBadge, etc.
│   ├── Document/                 # DocumentCard, Uploader, Viewer
│   ├── Layout/                   # Navbar, Sidebar
│   └── Theme/                    # ThemeToggle
├── lib/                          # 工具库 & 类型定义
│   ├── api-client.ts             # Fetch wrapper (替换 axios)
│   ├── auth-context.ts           # AuthContext 类型
│   ├── theme-context.ts          # ThemeContext 类型
│   └── auth.ts                   # 服务端 auth 工具
├── hooks/                        # React hooks
│   ├── useAuth.ts
│   ├── useTheme.ts
│   ├── useChat.ts
│   └── useConversations.ts
├── providers/                    # Client-side providers
│   ├── AuthProvider.tsx
│   └── ThemeProvider.tsx
└── utils/
    ├── markdown.ts
    └── storage.ts
```

### 2.2 组件树

```
<RootLayout>
  <ThemeProvider>
    <AuthProvider>
      <html>
        <body>
          {children}

          {/* /login 路径 */}
          /login → <LoginPage />

          {/* /chat|/documents|/profile|/evaluation 路径 */}
          (authenticated) → <AuthLayout>
            <Navbar />
            <Sidebar />           ← 仅在 /chat 可见
            <main>
              <Suspense fallback={<Loading />}>
                {children}
              </Suspense>
            </main>
          </AuthLayout>
        </body>
      </html>
    </AuthProvider>
  </ThemeProvider>
</RootLayout>
```

### 2.3 数据流

```
Server Component (SSR/ISR)                  Client Component ('use client')
├── fetch('/api/xxx')                       ├── fetch() / SSE streaming
├── 直接渲染静态内容                         ├── useState / useReducer
├── 将数据作为 props 传给 Client Comps       ├── useEffect for data fetching
│                                           └── Context (auth, theme)
└── API Proxy: next.config.ts rewrites
    /api/* → http://localhost:3000/api/*
```

---

## 3. 文件映射（Old → New）

### 3.1 删除文件

| 文件 | 说明 |
|------|------|
| `index.html` | Vite 入口 |
| `vite.config.ts` | Vite 配置 |
| `vitest.config.ts` | 替换为 vitest 兼容 Next.js 的新配置 |
| `tsconfig.node.json` | Vite 类型 |
| `src/main.tsx` | ReactDOM.createRoot |
| `src/App.tsx` | 路由逻辑迁移到 layouts |
| `src/App.module.css` | 布局样式 → Tailwind |
| `src/vite-env.d.ts` | Vite 类型 |

### 3.2 18 个 CSS Module 文件 → Tailwind

| 旧文件 | 新处理 |
|--------|--------|
| `src/styles/variables.css` | 保留变量 → 迁移到 `app/globals.css` |
| `src/components/Chat/*.module.css` (5个) | 删除，用 Tailwind |
| `src/components/Document/*.module.css` (3个) | 删除，用 Tailwind |
| `src/components/Error/*.module.css` (1个) | 删除，用 Tailwind |
| `src/components/Layout/*.module.css` (3个) | 删除，用 Tailwind |
| `src/components/Theme/*.module.css` (1个) | 删除，用 Tailwind |
| `src/pages/*.module.css` (5个) | 删除，用 Tailwind |

### 3.3 保留并调整的文件

| 文件 | 调整内容 |
|------|----------|
| `src/api/client.ts` | `localStorage` 加 SSR 守卫，或替换原生 fetch |
| `src/api/sse.ts` | 无改动（纯客户端） |
| `src/hooks/useChat.ts` | 无改动（纯客户端） |
| `src/hooks/useConversations.ts` | 可选替换 `client.get` 为 `fetch` |
| `src/hooks/useAuth.ts` | 调整 import 路径 |
| `src/hooks/useTheme.ts` | 调整 import 路径 |
| `src/context/auth-context.ts` | 类型定义移入 `lib/` |
| `src/context/theme-context.ts` | 类型定义移入 `lib/` |
| `src/context/AuthContext.tsx` | 改为 `providers/AuthProvider.tsx` + `'use client'` |
| `src/context/ThemeContext.tsx` | 改为 `providers/ThemeProvider.tsx` + `'use client'` |
| `src/utils/markdown.ts` | 无改动 |
| `src/utils/storage.ts` | 加 `typeof window` 守卫 |

### 3.4 新增文件

| 文件 | 说明 |
|------|------|
| `next.config.ts` | Next.js 配置（rewrites, images, etc.） |
| `tailwind.config.ts` | Tailwind 配置 + darkMode + 主题扩展 |
| `postcss.config.js` | PostCSS 配置 |
| `src/app/layout.tsx` | 根布局 |
| `src/app/page.tsx` | 根重定向 |
| `src/app/not-found.tsx` | 404 |
| `src/app/error.tsx` | 客户端错误 |
| `src/app/global-error.tsx` | 根错误 |
| `src/app/loading.tsx` | 全局 Loading |
| `src/app/globals.css` | Tailwind directives + 主题变量 |
| `src/app/login/page.tsx` | 登录页 |
| `src/app/(authenticated)/layout.tsx` | 认证布局 |
| `src/app/(authenticated)/loading.tsx` | 认证布局加载 |
| `src/app/(authenticated)/chat/page.tsx` | 聊天页 |
| `src/app/(authenticated)/documents/page.tsx` | 文档页 |
| `src/app/(authenticated)/profile/page.tsx` | 个人画像 |
| `src/app/(authenticated)/evaluation/page.tsx` | 评估看板 |
| `src/providers/AuthProvider.tsx` | Auth Client Provider |
| `src/providers/ThemeProvider.tsx` | Theme Client Provider |
| `src/lib/auth-context.ts` | Auth 类型 |
| `src/lib/theme-context.ts` | Theme 类型 |
| `src/lib/api-client.ts` | Fetch wrapper |
| `src/middleware.ts` | Next.js 认证中间件 |

---

## 4. 详细技术方案

### 4.1 主题系统迁移

**关键挑战**：SSR 时无法访问 `localStorage` 和 `window.matchMedia`。

**解决方案**：
1. `globals.css` 中保留 CSS 变量，使用 `@layer base` 注入 Tailwind
2. ThemeProvider 用 `'use client'` 包裹，初始化时使用 `suppressHydrationWarning`
3. 使用 `<script>` 内联方式在 `layout.tsx` 的 `<head>` 中注入主题初始化代码（避免 FOUC）
4. `darkMode: 'class'` 模式，通过切换 `<html>` 的 `class` 控制主题

### 4.2 认证系统迁移

**关键挑战**：认证状态在服务端和客户端间同步。

**解决方案**：
1. **Middleware** (`src/middleware.ts`)：检查 `/login` 外所有路由的 token cookie，未认证重定向
2. **AuthProvider** (`'use client'`)：初始化时从 localStorage 读取 token，解码用户信息
3. **API 请求**：在 `api-client.ts` 中统一从 localStorage 读取 token 加到 header

### 4.3 API 代理

```ts
// next.config.ts
const nextConfig = {
  async rewrites() {
    return [
      { source: '/api/:path*', destination: 'http://localhost:3000/api/:path*' },
    ];
  },
};
```

### 4.4 Tailwind 主题变量集成

```ts
// tailwind.config.ts
export default {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'bg-primary': 'var(--bg-primary)',
        'bg-secondary': 'var(--bg-secondary)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'accent': 'var(--accent-color)',
      },
    },
  },
};
```

---

## 5. 迁移阶段划分

本迁移分 **8 个阶段**，按依赖关系顺序执行：

| 阶段 | 名称 | 前置依赖 | 预估文件数 |
|------|------|----------|-----------|
| 1 | 项目骨架 & 配置 | 无 | 10+ |
| 2 | Auth & Theme 基础设施 | 阶段 1 | 8 |
| 3 | 布局系统 | 阶段 1, 2 | 8 |
| 4 | 登录 & 评估页面 | 阶段 3 | 2 |
| 5 | 文档页面 & 组件 | 阶段 3 | 6 |
| 6 | 聊天页面 & 组件 | 阶段 3 | 10 |
| 7 | 个人画像页面 | 阶段 3 | 2 |
| 8 | 测试 & 清理 | 阶段 4-7 | 10+ |

---

## 6. 风险与注意事项

1. **localStorage 在 SSR 不可用**：所有访问 localStorage 的代码需加 `typeof window !== 'undefined'` 守卫
2. **`'use client'` 边界**：与 SSE streaming 和 DOM API 交互的组件必须标记 `'use client'`
3. **Tailwind `darkMode` 策略**：使用 `class` 策略而非 `media`，与现有 CSS 变量主题兼容
4. **依赖版本**：Next.js 15+ 搭配 React 19，确保现有 React 18 代码兼容
5. **E2E 测试**：Playwright 配置只需改 `baseURL`，测试逻辑本身不需要改动


---

## 7. 技术栈版本

| 依赖 | 当前版本 | 目标版本 | 说明 |
|------|---------|---------|------|
| React | 18.3.0 | 19.x | 随 Next.js 15 升级 |
| React DOM | 18.3.0 | 19.x | 随 React 升级 |
| Next.js | 无 | 15.x | 新增 |
| Tailwind CSS | 无 | 3.x | 新增 |
| react-router-dom | 7.15.1 | 删除 | 由 Next.js App Router 替代 |
| @vitejs/plugin-react | 6.0.2 | 删除 | 由 Next.js 编译替代 |

### 7.1 React 18 → 19 兼容性评估

| 项目代码中的模式 | React 19 状态 | 需要修改？ |
|-----------------|---------------|-----------|
| `Component` class (ErrorBoundary) | ✅ 继续支持，`getDerivedStateFromError` + `componentDidCatch` 可用 | 否，但建议迁移到 `error.tsx` |
| `createPortal` (RetrievalPanel) | ✅ 继续支持 | 否 |
| `forwardRef` | 签名变化 (`ref` 作为 prop) | 项目未使用，无需改动 |
| `useRef` / `useEffect` / `useState` | ✅ 完全兼容 | 否 |
| `dangerouslySetInnerHTML` (markdown 渲染) | ✅ 继续支持 | 否 |
| `Suspense` + `lazy` | ✅ 增强 | 否 |
| `createContext` | ✅ 继续支持 | 否 |
| React Query (@tanstack/react-query v5) | ✅ 同时支持 React 18/19 | 无需改动 |
| `requestAnimationFrame` (useChat 中的 flush 逻辑) | ✅ 浏览器 API，无影响 | 否 |

**结论：现有代码无需对 React 19 做特殊适配，升级风险低。**

### 7.2 依赖升级注意事项

1. **`@types/react` / `@types/react-dom`**：必须升级到 `^19.0.0` 以匹配 React 19 类型
2. **React Query (`@tanstack/react-query`)**：v5 已支持 React 19，无需额外操作
3. **`react-router-dom`**：删除，由 Next.js 路由替代
4. **Tailwind CSS v3**：使用 `tailwind.config.ts` + `postcss.config.js` 标准配置，`darkMode: "class"` 策略与现有 CSS 变量主题兼容。
5. **Testing Library**：`@testing-library/react` 需要 `^16.3.0`（已支持 React 19）
