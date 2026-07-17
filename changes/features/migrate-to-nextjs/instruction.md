# Agent 指令：React + Vite → Next.js (App Router) + Tailwind CSS 迁移

> 【执行纪律】本迁移分 8 个阶段，严格按照阶段顺序逐一完成。每个阶段完成后需验证（`pnpm dev` 启动无报错、页面可访问）再进入下一阶段。

---

## 前置阅读（按顺序读）

1. `changes/features/migrate-to-nextjs/spec.md`
2. `apps/web/package.json`
3. `apps/web/src/main.tsx`
4. `apps/web/src/App.tsx`

---

## 阶段 1：项目骨架 & 配置

### T-01：安装依赖 & 配置 Next.js + Tailwind

#### 执行步骤

1. 进入 `apps/web` 目录

2. 安装 Next.js 15 + React 19 + Tailwind CSS v3 相关依赖：
   ```
   # 升级 React 18 -> 19，安装 Next.js 15 + Tailwind CSS v3
   pnpm add next@latest react@^19.0.0 react-dom@^19.0.0
   pnpm add -D @types/node @types/react@^19.0.0 @types/react-dom@^19.0.0
   pnpm add -D tailwindcss@^3 postcss autoprefixer
   ```

3. 删除旧的 Vite + React Router 依赖（保留其他已有依赖）：
   - 从 `package.json` 移除：`vite`, `@vitejs/plugin-react`, `react-router-dom`

4. 更新 `package.json` 的 scripts：
   ```json
   "scripts": {
     "dev": "next dev -p 5173",
     "build": "next build",
     "start": "next start -p 5173",
     "lint": "next lint",
     "test": "vitest run",
     "test:watch": "vitest",
     "test:coverage": "vitest run --coverage",
     "test:e2e": "playwright test",
     "test:e2e:ui": "playwright test --ui",
     "test:e2e:debug": "playwright test --debug"
   }
   ```

5. 创建 `apps/web/next.config.ts`：
   ```ts
   import type { NextConfig } from 'next';

   const nextConfig: NextConfig = {
     async rewrites() {
       return [
         { source: '/api/:path*', destination: 'http://localhost:3000/api/:path*' },
       ];
     },
   };

   export default nextConfig;
   ```

6. 创建 `apps/web/tailwind.config.ts`：
   ```ts
   import type { Config } from 'tailwindcss';

   export default {
     darkMode: 'class',
     content: ['./src/**/*.{ts,tsx}'],
     theme: {
       extend: {
         colors: {
           'bg-primary': 'var(--bg-primary)',
           'bg-secondary': 'var(--bg-secondary)',
           'bg-tertiary': 'var(--bg-tertiary)',
           'text-primary': 'var(--text-primary)',
           'text-secondary': 'var(--text-secondary)',
           'text-tertiary': 'var(--text-tertiary)',
           'border-color': 'var(--border-color)',
           'accent': 'var(--accent-color)',
           'accent-hover': 'var(--accent-hover)',
           'error': 'var(--error-color)',
           'success': 'var(--success-color)',
           'warning': 'var(--warning-color)',
           'user-message-bg': 'var(--user-message-bg)',
           'user-message-text': 'var(--user-message-text)',
           'sidebar-bg': 'var(--sidebar-bg)',
           'card-bg': 'var(--card-bg)',
           'input-bg': 'var(--input-bg)',
           'input-border': 'var(--input-border)',
           'hover-bg': 'var(--hover-bg)',
           'skeleton-bg': 'var(--skeleton-bg)',
         },
         fontFamily: {
           sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
         },
       },
     },
   } satisfies Config;
   ```

7. 创建 `apps/web/postcss.config.js`：
   ```js
   /** @type {import('postcss-load-config').Config} */
   module.exports = {
     plugins: {
       tailwindcss: {},
       autoprefixer: {},
     },
   };
   ```

8. 更新 `apps/web/tsconfig.json`：
   - 使用 Next.js 推荐的 tsconfig：
   ```json
   {
     "compilerOptions": {
       "target": "ES2017",
       "lib": ["dom", "dom.iterable", "esnext"],
       "allowJs": true,
       "skipLibCheck": true,
       "strict": true,
       "noEmit": true,
       "esModuleInterop": true,
       "module": "esnext",
       "moduleResolution": "bundler",
       "resolveJsonModule": true,
       "isolatedModules": true,
       "jsx": "preserve",
       "incremental": true,
       "plugins": [{ "name": "next" }],
       "paths": { "@/*": ["./src/*"] }
     },
     "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
     "exclude": ["node_modules"]
   }
   ```

9. 创建 `apps/web/src/app/globals.css`：
   - 在文件顶部添加 Tailwind 指令：`@tailwind base; @tailwind components; @tailwind utilities;`
   - 将 `src/styles/variables.css` 的全部 CSS 变量内容复制到 `@layer base` 中
   - 保留所有 CSS 自定义属性（`:root` 和 `[data-theme='dark']` 中的变量）

10. 删除不再需要的 Vite 文件：
    - `apps/web/index.html`
    - `apps/web/vite.config.ts`
    - `apps/web/tsconfig.node.json`
    - `apps/web/src/vite-env.d.ts`
    - `apps/web/src/styles/variables.css`（内容已迁移到 globals.css）

> ⚠️ React 19 兼容说明：项目中的 class component ErrorBoundary、createPortal、React Query v5 均与 React 19 兼容，无需额外改动。TypeScript 类型包 @types/react@^19.0.0 可能移除了某些已废弃的类型，构建时会提示，按类型错误逐一修复即可。

#### 验收标准
- [ ] `pnpm --filter web dev` 启动无报错，显示 Next.js 开发服务器
- [ ] `apps/web/next.config.ts`、`tailwind.config.ts`、`postcss.config.js` 存在且正确
- [ ] 旧的 Vite 文件已删除
- [ ] `globals.css` 包含 Tailwind 指令和 CSS 变量

---

## 阶段 2：Auth & Theme 基础设施

### T-02：迁移 Context / Provider 到 Next.js 兼容模式

#### 执行步骤

1. 创建 `apps/web/src/lib/` 目录

2. 将 `src/context/auth-context.ts` 复制为 `src/lib/auth-context.ts`（类型定义不变，删除 `REACT_APP` 相关常量）

3. 将 `src/context/theme-context.ts` 复制为 `src/lib/theme-context.ts`（类型定义不变）

4. 创建 `apps/web/src/providers/ThemeProvider.tsx`（从 `context/ThemeContext.tsx` 迁移）：
   - 顶部添加 `'use client'`
   - import 调整为 `@/lib/theme-context`
   - 在初始化阶段添加 `typeof window !== 'undefined'` 守卫
   - 通过切换 `<html>` 的 `class` 来控制 dark/light（替代 `data-theme` attribute）

5. 创建 `apps/web/src/providers/AuthProvider.tsx`（从 `context/AuthContext.tsx` 迁移）：
   - 顶部添加 `'use client'`
   - import 调整为 `@/lib/theme-context`
   - 加 `typeof window !== 'undefined'` 守卫

6. 创建 `apps/web/src/lib/api-client.ts`：
   ```ts
   // 替换 axios，使用原生 fetch，自动附加 token
   const API_BASE = '/api';

   interface ApiClientOptions extends RequestInit {
     skipAuth?: boolean;
   }

   export async function apiClient<T>(path: string, options: ApiClientOptions = {}): Promise<T> {
     const { skipAuth, ...fetchOptions } = options;
     const headers: Record<string, string> = {
       'Content-Type': 'application/json',
       ...(fetchOptions.headers as Record<string, string>),
     };

     if (!skipAuth && typeof window !== 'undefined') {
       const token = localStorage.getItem('hr_rag_token');
       if (token) {
         headers['Authorization'] = `Bearer ${token}`;
       }
     }

     const response = await fetch(`${API_BASE}${path}`, {
       ...fetchOptions,
       headers,
     });

     if (response.status === 401 && typeof window !== 'undefined') {
       localStorage.removeItem('hr_rag_token');
       window.location.href = '/login';
       throw new Error('Unauthorized');
     }

     if (!response.ok) {
       throw new Error(`HTTP ${response.status}`);
     }

     return response.json() as Promise<T>;
   }
   ```

7. 更新 `src/hooks/useAuth.ts`：调整 import 路径为 `@/lib/auth-context`

8. 更新 `src/hooks/useTheme.ts`：调整 import 路径为 `@/lib/theme-context`

9. 更新 `src/hooks/useConversations.ts`：将 `client.get/post/patch/delete` 替换为 `apiClient`

10. 创建 `apps/web/src/middleware.ts`：
    ```ts
    import { NextResponse } from 'next/server';
    import type { NextRequest } from 'next/server';

    export function middleware(request: NextRequest) {
      const token = request.cookies.get('hr_rag_token');
      const { pathname } = request.nextUrl;

      if (pathname.startsWith('/login')) {
        if (token) return NextResponse.redirect(new URL('/chat', request.url));
        return NextResponse.next();
      }

      if (!token) {
        return NextResponse.redirect(new URL('/login', request.url));
      }

      return NextResponse.next();
    }

    export const config = {
      matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
    };
    ```

#### 验收标准
- [ ] 所有 Provider 添加了 `'use client'` 指令
- [ ] `src/lib/` 和 `src/providers/` 目录结构正确
- [ ] hooks 的 import 路径已更新
- [ ] `middleware.ts` 存在且配置了正确的 matcher

---

## 阶段 3：布局系统

### T-03：创建 App Router 布局

#### 执行步骤

1. 创建 `apps/web/src/app/layout.tsx`：
   ```tsx
   import type { Metadata } from 'next';
   import './globals.css';
   import { ThemeProvider } from '@/providers/ThemeProvider';
   import { AuthProvider } from '@/providers/AuthProvider';

   export const metadata: Metadata = {
     title: 'HR RAG Assistant',
     description: '智能 HR 问答助手',
   };

   export default function RootLayout({ children }: { children: React.ReactNode }) {
     return (
       <html lang="zh-CN" suppressHydrationWarning>
         <head>
           <script dangerouslySetInnerHTML={{
             __html: `
               (function(){
                 var m = localStorage.getItem('hr_rag_theme') || 'system';
                 var r = m === 'system'
                   ? (window.matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')
                   : m;
                 document.documentElement.classList.add(r);
               })();
             `
           }} />
         </head>
         <body className="font-sans bg-bg-primary text-text-primary m-0">
           <ThemeProvider>
             <AuthProvider>
               {children}
             </AuthProvider>
           </ThemeProvider>
         </body>
       </html>
     );
   }
   ```

2. 创建 `apps/web/src/app/page.tsx`（根路径重定向）：
   ```tsx
   import { redirect } from 'next/navigation';

   export default function Home() {
     redirect('/chat');
   }
   ```

3. 创建 `apps/web/src/app/not-found.tsx`（自定义 404）：
   ```tsx
   import Link from 'next/link';

   export default function NotFound() {
     return (
       <div className="flex flex-col items-center justify-center min-h-screen gap-4">
         <h1 className="text-4xl font-bold">404</h1>
         <p className="text-text-secondary">页面未找到</p>
         <Link href="/chat" className="text-accent hover:text-accent-hover underline">
           返回对话
         </Link>
       </div>
     );
   }
   ```

4. 创建 `apps/web/src/app/error.tsx`：
   ```tsx
   'use client';

   export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
     return (
       <div className="flex flex-col items-center justify-center min-h-screen gap-4">
         <div className="text-4xl">⚠️</div>
         <h1 className="text-2xl font-bold">页面出错了</h1>
         <p className="text-text-secondary">{error.message || '发生了未知错误'}</p>
         <button onClick={reset} className="px-4 py-2 bg-accent text-white rounded hover:bg-accent-hover">
           重试
         </button>
       </div>
     );
   }
   ```

5. 创建 `apps/web/src/app/loading.tsx`：
   ```tsx
   export default function Loading() {
     return (
       <div className="flex flex-col gap-4 p-8 animate-pulse">
         <div className="h-12 bg-skeleton-bg rounded w-1/3" />
         <div className="h-64 bg-skeleton-bg rounded" />
         <div className="h-64 bg-skeleton-bg rounded" />
       </div>
     );
   }
   ```

6. 创建 `apps/web/src/app/(authenticated)/layout.tsx`：
   ```tsx
   'use client';

   import { useCallback, useState } from 'react';
   import { usePathname } from 'next/navigation';
   import Navbar from '@/components/Layout/Navbar';
   import Sidebar from '@/components/Layout/Sidebar';
   import { useConversations } from '@/hooks/useConversations';

   export default function AuthenticatedLayout({ children }: { children: React.ReactNode }) {
     const pathname = usePathname();
     const {
       conversations,
       activeConvId,
       isLoading: convsLoading,
       fetchList,
       createConversation,
       renameConversation,
       deleteConversation,
       selectConversation,
     } = useConversations();

     const [sidebarOpen, setSidebarOpen] = useState(false);

     const toggleSidebar = useCallback(() => setSidebarOpen(v => !v), []);
     const closeSidebar = useCallback(() => setSidebarOpen(false), []);

     const handleNew = useCallback(async () => {
       await createConversation();
     }, [createConversation]);

     const handleSelect = useCallback((id: string) => {
       selectConversation(id);
       closeSidebar();
     }, [selectConversation, closeSidebar]);

     const sidebarVisible = pathname === '/chat';

     return (
       <div className="flex h-screen overflow-hidden">
         {sidebarVisible && (
           <Sidebar
             conversations={conversations}
             activeConvId={activeConvId}
             isLoading={convsLoading}
             onNew={handleNew}
             onSelect={handleSelect}
             onRename={(id, title) => renameConversation(id, title)}
             onDelete={(id) => { deleteConversation(id); fetchList(); }}
           />
         )}
         {sidebarVisible && sidebarOpen && (
           <div className="fixed inset-0 bg-black/30 z-40" onClick={closeSidebar} />
         )}
         <main className="flex-1 overflow-y-auto flex flex-col">
           {sidebarVisible && (
             <button
               className="hidden max-md:flex items-center justify-center w-9 h-9 border-none bg-transparent text-xl cursor-pointer text-text-primary p-0 rounded ml-2 hover:bg-hover-bg"
               onClick={toggleSidebar}
               aria-label="切换侧边栏"
             >
               ☰
             </button>
           )}
           {children}
         </main>
       </div>
     );
   }
   ```

7. 创建 `apps/web/src/app/(authenticated)/loading.tsx`：
   ```tsx
   export default function AuthenticatedLoading() {
     return (
       <div className="flex flex-col gap-4 p-8 animate-pulse">
         <div className="h-12 bg-skeleton-bg rounded" />
         <div className="h-12 bg-skeleton-bg rounded w-2/3" />
         <div className="h-96 bg-skeleton-bg rounded" />
       </div>
     );
   }
   ```

8. 迁移 Navbar 组件：
   - 将 `compoennts/Layout/Navbar.tsx` 复制到新位置，添加 `'use client'`
   - `useNavigate`/`useLocation` → `useRouter`/`usePathname` from `next/navigation`
   - `Link` from `react-router-dom` → `Link` from `next/link`
   - CSS Module classes → Tailwind classes
   - 删除 `Navbar.module.css`

9. 迁移 Sidebar 组件：
   - 添加 `'use client'`
   - 更新 import（`Link` from `next/link`）
   - CSS Module → Tailwind
   - 删除 `Sidebar.module.css`

#### 验收标准
- [ ] 根 layout 正确包裹了 ThemeProvider + AuthProvider
- [ ] 访问 `/login` 显示登录页（尚未实现，但不应白屏）
- [ ] 访问 `/chat` 被 middleware 重定向到 `/login`（尚未实现登录页）
- [ ] 访问 `/nonexistent` 显示 404 页面
- [ ] `loading.tsx` 和 `error.tsx` 正确导出

---

## 阶段 4：登录 & 评估页面

### T-04：迁移 LoginPage（SSG）

#### 执行步骤

1. 创建 `apps/web/src/app/login/page.tsx`
   - 从 `pages/LoginPage.tsx` 迁移
   - 添加 `'use client'`
   - `useNavigate` → `useRouter` from `next/navigation`
   - `Navigate` 组件 → `redirect()` 或 `router.replace()`
   - CSS Module → Tailwind
   - 删除 `LoginPage.module.css`

2. 登录页是纯静态页面（无数据依赖），Next.js 默认就是 SSG

### T-05：迁移 EvaluationDashboard（ISR）

#### 执行步骤

1. 创建 `apps/web/src/app/(authenticated)/evaluation/page.tsx`
   - 从 `pages/EvaluationDashboard.tsx` 迁移
   - 添加 `'use client'`（因为使用了 fetch + 客户端状态）
   - 移除 `Navbar` 组件导入（布局已经包含）
   - CSS Module → Tailwind
   - 删除 `EvaluationDashboard.module.css`

2. 添加 ISR 配置（可选，纯 client 组件 ISR 需要在 Server Component wrapper 中设置）

#### 验收标准
- [ ] `/login` 显示登录表单，输入账号密码可登录
- [ ] `/evaluation` 显示评估看板，数据加载正常
- [ ] 登录后自动重定向到 `/chat`

---

## 阶段 5：文档页面 & 组件

### T-06：迁移 DocumentPage + DocumentCard + DocumentUploader + DocumentViewer（ISR）

#### 执行步骤

1. 创建 `apps/web/src/app/(authenticated)/documents/page.tsx`
   - 从 `pages/DocumentPage.tsx` 迁移
   - 添加 `'use client'`
   - 移除 `Navbar` 导入
   - CSS Module → Tailwind
   - 删除 `DocumentPage.module.css`

2. 迁移 `DocumentCard` 组件：
   - CSS Module → Tailwind
   - 删除 `DocumentCard.module.css`

3. 迁移 `DocumentUploader` 组件：
   - CSS Module → Tailwind
   - 删除 `DocumentUploader.module.css`

4. 迁移 `DocumentViewer` 组件：
   - CSS Module → Tailwind
   - 删除 `DocumentViewer.module.css`

#### 验收标准
- [ ] `/documents` 显示文档列表，分类筛选正常
- [ ] 点击文档卡片打开查看器
- [ ] HR 角色可以上传文档

---

## 阶段 6：聊天页面 & 组件

### T-07：迁移 ChatPage + ChatMessage + 子组件（SSR shell + Client）

#### 执行步骤

1. 创建 `apps/web/src/app/(authenticated)/chat/page.tsx`
   - 从 `pages/ChatPage.tsx` 迁移
   - 移除 `Navbar` 导入
   - 使用 `useSearchParams` 替代 props 传 activeConvId
   - CSS Module → Tailwind
   - 删除 `ChatPage.module.css`

2. 迁移 `ChatMessage` 组件：
   - CSS Module → Tailwind
   - 删除 `ChatMessage.module.css`

3. 迁移 `ConfidenceBadge` 组件：
   - CSS Module → Tailwind
   - 删除 `ConfidenceBadge.module.css`

4. 迁移 `HallucinationWarning` 组件：
   - CSS Module → Tailwind
   - 删除 `HallucinationWarning.module.css`

5. 迁移 `RetrievalPanel` 组件：
   - CSS Module → Tailwind
   - 删除 `RetrievalPanel.module.css`
   - `createPortal` → 确保 body 引用 SSR 安全

6. 迁移 `ToolCallCard` 组件：
   - CSS Module → Tailwind
   - 删除 `ToolCallCard.module.css`

7. 迁移 `Toast` 工具函数：
   - 添加 Tailwind 样式内联注入（或改为 `<Toast>` 组件）

#### 验收标准
- [ ] `/chat` 显示聊天界面，输入问题可发送
- [ ] SSE streaming 正常显示
- [ ] 消息气泡、引用来源、置信度徽章等 UI 正确
- [ ] 工具调用卡片交互正常

---

## 阶段 7：个人画像页面

### T-08：迁移 ProfilePage（SSR + Client）

#### 执行步骤

1. 创建 `apps/web/src/app/(authenticated)/profile/page.tsx`
   - 从 `pages/ProfilePage.tsx` 迁移（最复杂的页面，668 行）
   - 添加 `'use client'`
   - 移除 `Navbar` 导入
   - CSS Module → Tailwind
   - 删除 `ProfilePage.module.css`

2. 特别注意：ProfilePage 包含日历组件、餐补统计、年份选择器等复杂 UI

#### 验收标准
- [ ] `/profile` 显示用户画像完整信息
- [ ] 日历组件正常显示和切换
- [ ] 餐补汇总、年假余额等功能正常
- [ ] 加载状态有 skeleton 效果

---

## 阶段 8：测试 & 清理

### T-09：更新测试配置 & 清理旧文件

#### 执行步骤

1. 创建新的 `vitest.config.ts`（兼容 Next.js）：
   ```ts
   import { defineConfig } from 'vitest/config';
   import path from 'path';

   export default defineConfig({
     test: {
       globals: true,
       environment: 'jsdom',
       setupFiles: './src/test-setup.ts',
       include: ['src/**/*.test.{ts,tsx}'],
     },
     resolve: {
       alias: { '@': path.resolve(__dirname, './src') },
     },
   });
   ```

2. 删除已不再需要的旧文件：
   - `src/main.tsx`
   - `src/App.tsx`
   - `src/App.module.css`
   - `src/context/AuthContext.tsx`（已迁移到 providers/）
   - `src/context/ThemeContext.tsx`（已迁移到 providers/）
   - 所有已迁移的 `.module.css` 文件

3. 更新 Playwright 配置 `playwright.config.ts`：
   - `baseURL` 从 `http://localhost:5173` 改为 `http://localhost:5173`（如果端口不变则无需改动）
   - `webServer.command` 从 `pnpm dev` 改为确认指向 `next dev`

4. 更新根目录 `package.json` 脚本：
   - 确认 `dev:web` 正确使用 `next dev`
   - `build` 脚本使用 `next build`

5. 运行测试确认一切正常：
   - `pnpm --filter web test`（单元测试）
   - `pnpm --filter web test:e2e`（E2E 测试，可选）

#### 验收标准
- [ ] 旧的 Vite 文件已全部清理
- [ ] 单元测试通过
- [ ] E2E 测试通过（可选）
- [ ] `pnpm build` 构建成功
- [ ] 项目无未使用的 import 和文件

