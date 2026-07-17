'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen gap-4">
      <div className="text-4xl">⚠️</div>
      <h1 className="text-2xl font-bold">页面出错了</h1>
      <p className="text-text-secondary">{error.message || '发生了未知错误'}</p>
      <button
        onClick={reset}
        className="px-4 py-2 bg-accent text-white rounded hover:bg-accent-hover"
      >
        重试
      </button>
    </div>
  );
}
