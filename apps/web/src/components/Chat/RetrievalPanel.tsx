import { type FC, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

import type { Message } from '@/hooks/useChat';

interface RetrievalPanelProps {
  message: Message;
  onClose: () => void;
}

export const RetrievalPanel: FC<RetrievalPanelProps> = ({ message, onClose }) => {
  const detail = message.retrievalDetail;
  const sources = message.sources ?? [];

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose],
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [handleKeyDown]);

  const chartData = sources.map((s) => ({
    name: `《${s.documentTitle}》${s.chunk.slice(0, 20)}...`,
    fullName: `《${s.documentTitle}》\n${s.chunk}`,
    similarity: Number((s.similarity * 100).toFixed(0)),
  }));

  return createPortal(
    <>
      <div
        className="fixed inset-0 bg-black/30 z-[499] animate-[fadeIn_0.2s_ease]"
        onClick={onClose}
      />
      <div className="fixed top-0 right-0 w-[480px] max-w-[90vw] h-screen bg-bg-primary shadow-lg z-[500] flex flex-col animate-[slideIn_0.25s_ease]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border-color shrink-0">
          <h2 className="text-base font-semibold m-0">检索详情</h2>
          <button
            className="bg-transparent border-none text-lg cursor-pointer text-text-secondary px-2 py-1 rounded hover:bg-hover-bg"
            onClick={onClose}
            type="button"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {chartData.length > 0 && (
            <div className="mb-6">
              <p className="text-xs font-semibold mb-3 text-text-secondary">文档相似度</p>
              {chartData.map((item) => (
                <div key={item.name} className="flex items-center gap-2.5 mb-2 text-xs">
                  <span
                    className="w-[90px] shrink-0 text-text-secondary truncate"
                    title={item.fullName}
                  >
                    {item.name}
                  </span>
                  <div className="flex-1 h-2.5 bg-bg-tertiary rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-accent transition-[width_0.3s_ease]"
                      style={{ width: `${String(item.similarity)}%` }}
                    />
                  </div>
                  <span className="w-9 shrink-0 text-right text-text-tertiary text-xs">
                    {item.similarity}%
                  </span>
                </div>
              ))}
            </div>
          )}

          {detail && (
            <div className="mb-6">
              <p className="text-xs font-semibold mb-3 text-text-secondary">检索来源贡献</p>
              {[
                { label: '向量检索', count: detail.vectorCount, color: 'bg-accent' },
                { label: '关键词检索', count: detail.keywordCount, color: 'bg-[#34d399]' },
              ].map(({ label, count, color }) => (
                <div key={label} className="flex items-center gap-3 mb-2 text-xs">
                  <span className="w-[100px] shrink-0 text-text-secondary">{label}</span>
                  <div
                    className="h-2 rounded transition-[width_0.3s_ease] ${color}"
                    style={{
                      width: `${String(Math.min((count / Math.max(detail.mergedCount, 1)) * 100, 100))}%`,
                      backgroundColor: color.includes('accent') ? 'var(--accent-color)' : '#34d399',
                    }}
                  />
                  <span className="text-text-tertiary text-xs">{count} 条</span>
                </div>
              ))}
            </div>
          )}

          {message.reasoning && (
            <div className="mb-6">
              <p className="text-xs font-semibold mb-3 text-text-secondary">检索过程</p>
              <pre className="bg-bg-tertiary border border-border-color rounded-md p-3 text-xs font-mono leading-relaxed max-h-[300px] overflow-y-auto whitespace-pre-wrap break-words text-text-secondary">
                {message.reasoning}
              </pre>
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideIn{from{transform:translateX(100%)}to{transform:translateX(0)}}`}</style>
    </>,
    document.body,
  );
};
