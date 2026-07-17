# PR: Migrate frontend from Vite + CSS Modules to Next.js App Router + Tailwind CSS

## 变更概要

将前端 `apps/web` 从 React 18 + Vite + React Router + CSS Modules 迁移到 Next.js 15 (App Router) + Tailwind CSS，实现 SSR/ISR/SSG 混合渲染策略。

## 渲染策略

| 页面 | 策略 | 原因 |
|------|------|------|
| /login | SSG | 纯静态表单 |
| /chat | SSR shell + Client | SSE streaming 完全客户端 |
| /documents | ISR (60s) | 低频变化数据 |
| /profile | SSR | 高度个性化 |
| /evaluation | ISR (300s) | 按需运行 |

## 改动统计

- **删除：** ~25 个文件（Vite 配置 / CSS Modules / 旧入口）
- **新增：** ~25 个文件（Next.js 配置 / App Router 页面 / Tailwind）
- **保留：** ~12 个文件（hooks / SSE / utils / 业务逻辑）
- **后端变更：** 0（API 通过 next.config.ts rewrites 代理）

## 关键架构变化

1. 集中式 react-router-dom 路由 → 文件系统 App Router
2. 18 个 CSS Module + 1 个 variables.css → Tailwind CSS utilities
3. axios → 原生 fetch (api-client.ts)
4. 客户端 only → 混合渲染 (SSR/ISR/SSG)
5. 新增 middleware.ts 做认证守卫
6. Context Provider 迁移到 Next.js 兼容模式（'use client'）

## 向后兼容

- 全部 API 路径不变（`/api/*`）
- `apps/api` 后端代码零改动
- Playwright E2E 测试仅更新 baseURL
- 单元测试基本保留原配置

## 测试

- [ ] `pnpm --filter web test` 单元测试通过
- [ ] `pnpm --filter web build` 构建成功
- [ ] `pnpm --filter web dev` 开发服务器正常
- [ ] `pnpm dev` 前后端联调正常

