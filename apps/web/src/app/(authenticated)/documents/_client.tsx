'use client';

// ISR: 60 秒增量静态再生，文档数据低频变化
export const revalidate = 60;

import { useCallback, useEffect, useMemo, useState } from 'react';

import { DocumentCard, type HRDocument } from '@/components/Document/DocumentCard';
import { DocumentUploader } from '@/components/Document/DocumentUploader';
import { DocumentViewer } from '@/components/Document/DocumentViewer';
import { useAuth } from '@/hooks/useAuth';
import { apiClient } from '@/lib/api-client';

const CATEGORY_FILTERS = [
  { id: '', name: '全部' },
  { id: 'annual_leave', name: '年假' },
  { id: 'reimbursement', name: '报销' },
  { id: 'promotion', name: '晋升' },
  { id: 'attendance', name: '考勤' },
  { id: 'welfare', name: '福利' },
];

export default function DocumentPage() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<HRDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [selectedDoc, setSelectedDoc] = useState<HRDocument | null>(null);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiClient<{ documents: HRDocument[] }>('/documents');
      setDocuments(data.documents);
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDocuments();
  }, [fetchDocuments]);

  const filteredDocuments = useMemo(() => {
    let result = documents;
    if (activeCategory) result = result.filter((d) => d.category === activeCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter((d) => d.title.toLowerCase().includes(q));
    }
    return result;
  }, [documents, activeCategory, searchQuery]);

  const handleCardClick = useCallback(
    (id: string) => {
      const doc = documents.find((d) => d.id === id);
      if (doc) setSelectedDoc(doc);
    },
    [documents],
  );

  const handleCloseViewer = useCallback(() => {
    setSelectedDoc(null);
  }, []);
  const handleUploadSuccess = useCallback(() => {
    void fetchDocuments();
  }, [fetchDocuments]);

  return (
    <div className="flex flex-col flex-1 bg-bg-primary">
      <div className="flex items-center justify-between px-6 py-4 border-b border-border-color bg-bg-secondary flex-wrap gap-3">
        <div className="flex gap-5">
          <span className="text-sm text-text-secondary">📚 {documents.length} 个文档</span>
        </div>
        {user?.role === 'hr' && <DocumentUploader onSuccess={handleUploadSuccess} />}
      </div>

      <div className="px-6 py-4 flex flex-col gap-3">
        <input
          className="w-full max-w-[400px] px-4 py-2 border border-input-border rounded-lg bg-input-bg text-text-primary text-sm outline-none focus:border-accent placeholder:text-text-tertiary"
          type="text"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
          }}
          placeholder="搜索文档标题..."
        />
        <div className="flex gap-2 flex-wrap">
          {CATEGORY_FILTERS.map((cat) => (
            <button
              key={cat.id}
              className={`px-4 py-1.5 border rounded-full text-sm cursor-pointer transition-colors ${
                activeCategory === cat.id
                  ? 'border-accent bg-accent text-white'
                  : 'border-border-color bg-card-bg text-text-secondary hover:bg-hover-bg'
              }`}
              onClick={() => {
                setActiveCategory(cat.id);
              }}
              type="button"
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 px-6">
        {loading && <p className="text-center text-text-tertiary py-16 text-sm">加载中...</p>}
        {!loading && filteredDocuments.length === 0 && documents.length === 0 && (
          <p className="text-center text-text-tertiary py-16 text-sm">暂无文档</p>
        )}
        {!loading && filteredDocuments.length === 0 && documents.length > 0 && (
          <p className="text-center text-text-tertiary py-16 text-sm">未找到匹配的文档</p>
        )}
        {filteredDocuments.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDocuments.map((doc) => (
              <DocumentCard key={doc.id} document={doc} onClick={handleCardClick} />
            ))}
          </div>
        )}
      </div>

      <DocumentViewer document={selectedDoc} onClose={handleCloseViewer} />
    </div>
  );
}
