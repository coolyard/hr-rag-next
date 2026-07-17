import { type FC, useCallback } from 'react';

export interface HRDocument {
  id: string;
  filename: string;
  title: string;
  category: string;
  categoryName: string;
  updatedAt: string;
}

interface DocumentCardProps {
  document: HRDocument;
  onClick: (id: string) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  annual_leave: '年假',
  reimbursement: '报销',
  promotion: '晋升',
  attendance: '考勤',
  welfare: '福利',
  custom: '自定义',
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${String(d.getFullYear())}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function categoryColor(doc: HRDocument) {
  const mapping: Record<string, string> = {
    annual_leave: 'annual',
    reimbursement: 'reimburse',
    welfare: 'benefits',
  };
  const key = mapping[doc.category] || doc.category;
  return {
    bg: `var(--category-${key}-bg)`,
    text: `var(--category-${key}-text)`,
  };
}

export const DocumentCard: FC<DocumentCardProps> = ({ document: doc, onClick }) => {
  const { bg, text } = categoryColor(doc);

  const handleClick = useCallback(() => {
    onClick(doc.id);
  }, [doc.id, onClick]);

  return (
    <div
      className="rounded-xl p-5 cursor-pointer flex flex-col gap-2 min-h-[120px] transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-2 focus:outline-accent focus:outline-offset-2"
      style={{ background: bg, color: text }}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onClick(doc.id);
      }}
    >
      <span
        className="text-xs font-semibold opacity-80 uppercase tracking-wide"
        style={{ color: text }}
      >
        {CATEGORY_LABELS[doc.category] || doc.categoryName}
      </span>
      <h3 className="text-base font-semibold m-0 leading-snug">{doc.title}</h3>
      <div className="flex gap-4 text-xs opacity-70 mt-auto">
        <span>更新于 {formatDate(doc.updatedAt)}</span>
      </div>
    </div>
  );
};
