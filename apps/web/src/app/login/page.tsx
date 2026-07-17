'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';
import { getStoredCredentials } from '@/utils/storage';

export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const router = useRouter();
  const usernameRef = useRef<HTMLInputElement>(null);

  const stored = getStoredCredentials();
  const [username, setUsername] = useState(stored?.username ?? 'hr');
  const [password, setPassword] = useState(stored?.password ?? '123456');
  const [remember, setRemember] = useState(stored !== null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      router.replace('/chat');
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = useCallback(async () => {
    if (!username.trim() || !password.trim()) return;
    setError('');
    setSubmitting(true);
    try {
      await login(username, password, remember);
    } catch (err) {
      const axiosError = err as { response?: { data?: { message?: string } }; message?: string };
      if (axiosError.response?.data?.message) {
        setError(axiosError.response.data.message);
      } else if (axiosError.message === 'Network Error') {
        setError('网络异常，请稍后重试');
      } else {
        setError('登录失败，请稍后重试');
      }
    } finally {
      setSubmitting(false);
    }
  }, [username, password, remember, login]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !submitting) void handleSubmit();
    },
    [handleSubmit, submitting],
  );

  return (
    <div className="flex items-center justify-center min-h-screen bg-bg-primary">
      <div className="w-[400px] p-10 border border-border-color rounded-xl bg-card-bg shadow-md">
        <h1 className="text-2xl font-bold text-accent text-center mb-1">HR 智能助手</h1>
        <p className="text-sm text-text-secondary text-center mb-7">请登录以继续</p>
        <div className="mb-4">
          <input
            ref={usernameRef}
            className="w-full px-3.5 py-2.5 border border-input-border rounded-lg text-sm outline-none bg-input-bg text-text-primary focus:border-accent disabled:opacity-60 box-border"
            type="text"
            value={username}
            onChange={(e) => {
              setUsername(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            placeholder="请输入账号"
            disabled={submitting}
            autoComplete="username"
          />
        </div>
        <div className="mb-4">
          <input
            className="w-full px-3.5 py-2.5 border border-input-border rounded-lg text-sm outline-none bg-input-bg text-text-primary focus:border-accent disabled:opacity-60 box-border"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            placeholder="请输入密码"
            disabled={submitting}
            autoComplete="current-password"
          />
        </div>
        <label className="flex items-center gap-2 mb-4 text-xs text-text-secondary cursor-pointer">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => {
              setRemember(e.target.checked);
            }}
            className="w-4 h-4 accent-accent"
          />
          记住用户名和密码
        </label>
        {error && <p className="text-xs text-error mb-4">{error}</p>}
        <button
          className="w-full py-2.5 border-none rounded-lg bg-accent text-white text-sm font-medium cursor-pointer hover:bg-accent-hover disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={() => void handleSubmit()}
          disabled={submitting || !username.trim() || !password.trim()}
          type="button"
        >
          {submitting ? '登录中...' : '登录'}
        </button>
        <div className="mt-5 p-3.5 rounded-lg bg-bg-secondary">
          <p className="text-xs font-semibold text-text-tertiary mb-2">演示账号</p>
          <p className="text-xs text-text-secondary font-mono mb-1">
            <span className="inline-block min-w-[60px] font-sans font-medium text-text-primary">
              HR 专员
            </span>{' '}
            hr / 123456
          </p>
          <p className="text-xs text-text-secondary font-mono">
            <span className="inline-block min-w-[60px] font-sans font-medium text-text-primary">
              普通员工
            </span>{' '}
            employee / 123456
          </p>
        </div>
      </div>
    </div>
  );
}
