import { type FC, useEffect, useState } from 'react';

import type { HRDocument } from '@/components/Document/DocumentCard';
import { apiClient } from '@/lib/api-client';
import { renderMarkdown } from '@/utils/markdown';

interface DocumentViewerProps {
  document: HRDocument | null;
  onClose: () => void;
}

export const DocumentViewer: FC<DocumentViewerProps> = ({ document: doc, onClose }) => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;

    const fetchContent = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiClient<{ content: string }>(`/documents/${doc.id}`);
        if (!cancelled) setContent(data.content);
      } catch {
        if (!cancelled) setError('加载文档失败');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void fetchContent();
    return () => {
      cancelled = true;
    };
  }, [doc]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (doc) document.addEventListener('keydown', handler);
    return () => {
      document.removeEventListener('keydown', handler);
    };
  }, [doc, onClose]);

  if (!doc) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 z-[1000] flex items-center justify-center p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="bg-bg-primary rounded-xl w-full max-w-[800px] max-h-[85vh] flex flex-col shadow-xl">
        <div className="flex items-center justify-between px-6 py-5 border-b border-border-color shrink-0">
          <h2 className="text-xl font-semibold m-0 text-text-primary">{doc.title}</h2>
          <button
            className="bg-transparent border-none text-lg text-text-secondary cursor-pointer px-2 py-1 rounded hover:bg-hover-bg"
            onClick={onClose}
            type="button"
          >
            ✕
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          {loading && <p className="text-center text-text-secondary py-10">加载中...</p>}
          {error && <p className="text-center text-error py-10">{error}</p>}
          {!loading && !error && content && (
            <div
              className="text-text-primary leading-relaxed text-sm [&_h1]:text-xl [&_h1]:mb-4 [&_h2]:text-lg [&_h2]:mt-5 [&_h2]:mb-2.5 [&_h2]:text-accent [&_h3]:text-base [&_h3]:mt-4 [&_h3]:mb-2 [&_p]:my-2 [&_code]:bg-bg-tertiary [&_code]:rounded [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-sm [&_pre]:bg-bg-tertiary [&_pre]:rounded-lg [&_pre]:p-4 [&_pre]:overflow-x-auto [&_pre]:my-3 [&_pre]:border [&_pre]:border-border-color [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_ul]:pl-6 [&_ul]:my-2 [&_li]:my-1 [&_strong]:text-text-primary [&_em]:text-text-secondary]"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
