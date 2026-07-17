import React from 'react';

interface ConfidenceBadgeProps {
  level?: 'high' | 'medium' | 'low';
}

const config: Record<string, { text: string; classes: string }> = {
  high: { text: '高置信度', classes: 'text-success bg-success/10' },
  medium: { text: '中置信度', classes: 'text-warning bg-warning/10' },
  low: { text: '低置信度', classes: 'text-error bg-error/10' },
};

export const ConfidenceBadge: React.FC<ConfidenceBadgeProps> = ({ level }) => {
  if (!level) return null;
  const c = config[level];
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${c.classes}`}>
      {c.text}
    </span>
  );
};
