'use client';

import { type FC } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

import { ThemeToggle } from '@/components/Theme/ThemeToggle';
import { useAuth } from '@/hooks/useAuth';

interface NavbarProps {
  toggleSidebar?: () => void;
  sidebarVisible?: boolean;
}

export const Navbar: FC<NavbarProps> = ({ toggleSidebar, sidebarVisible }) => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    // Auth guard in layout.tsx handles redirect when isAuthenticated becomes false
  };

  const isActive = (path: string): boolean => pathname === path;

  const navLinkClass = (path: string) =>
    `px-3 py-1.5 rounded text-sm no-underline ${
      isActive(path) ? 'bg-accent text-white' : 'text-text-primary hover:bg-hover-bg'
    }`;

  return (
    <nav className="flex items-center h-14 px-4 bg-bg-primary border-b border-border-color gap-4 shrink-0">
      {sidebarVisible && toggleSidebar && (
        <button
          onClick={toggleSidebar}
          className="md:hidden flex items-center justify-center w-9 h-9 border-none bg-transparent text-xl cursor-pointer text-text-primary p-0 rounded hover:bg-hover-bg"
          aria-label="切换侧边栏"
          type="button"
        >
          ☰
        </button>
      )}
      <span className="text-lg font-bold shrink-0">HR 智能助手</span>
      <div className="flex items-center gap-1">
        <Link href="/chat" className={navLinkClass('/chat')}>
          💬 <span className="hidden sm:inline">对话</span>
        </Link>
        <Link href="/documents" className={navLinkClass('/documents')}>
          📚 <span className="hidden sm:inline">文档</span>
        </Link>
        <Link href="/profile" className={navLinkClass('/profile')}>
          👤 <span className="hidden sm:inline">我的</span>
        </Link>
        {user?.role === 'hr' && (
          <Link href="/evaluation" className={navLinkClass('/evaluation')}>
            📊 <span className="hidden sm:inline">评估</span>
          </Link>
        )}
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <ThemeToggle />
        {user && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-text-primary">{user.displayName}</span>
            <span className="text-text-secondary text-xs">
              {user.role === 'hr' ? 'HR专员' : '员工'}
            </span>
            <button
              className="text-xs text-text-tertiary hover:text-accent bg-transparent border-none cursor-pointer p-0"
              onClick={handleLogout}
              type="button"
            >
              退出登录
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
