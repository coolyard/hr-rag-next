import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Middleware - 基础路由保护
 *
 * 当前实现：所有路由放行，认证由客户端 AuthProvider 在 (authenticated)/layout.tsx 中处理。
 *
 * 未来增强：可改为 cookie-based JWT 验证，实现真正的服务端路由守卫：
 * 1. 登录时同时设置 cookie + localStorage
 * 2. middleware 读取 cookie 中的 token 并验证
 * 3. 未认证请求重定向到 /login
 */
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
