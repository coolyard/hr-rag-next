import type { Page } from '@playwright/test';
import { createMockJWT } from '../utils/jwt';

/**
 * 通过 addInitScript 在页面加载前注入 JWT token，绕过登录页面。
 * 无需导航，避免 LoginPage 检测到 token 后重定向造成的竞态条件。
 */
export async function loginAs(page: Page, role: 'employee' | 'hr'): Promise<void> {
  const token = createMockJWT(
    role === 'employee' ? 'employee' : 'hr',
    role === 'employee' ? 'user-1' : 'user-2',
    role,
  );
  await page.addInitScript(`window.localStorage.setItem('hr_rag_token', '${token}');`);
}
