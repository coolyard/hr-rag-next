import { type FC } from 'react';

interface ErrorFallbackProps {
  error: Error;
  onRetry: () => void;
}

export const ErrorFallback: FC<ErrorFallbackProps> = ({ error, onRetry }) => (
  <div className="flex flex-col items-center justify-center h-screen gap-4 bg-bg-primary text-text-primary">
    <div className="text-4xl">⚠️</div>
    <h1 className="text-2xl font-bold">页面出错了</h1>
    <p className="text-text-secondary">{error.message || '发生了未知错误，请重试。'}</p>
    <button
      className="px-4 py-2 bg-accent text-white rounded hover:bg-accent-hover border-none cursor-pointer"
      onClick={onRetry}
      type="button"
    >
      重试
    </button>
  </div>
);
