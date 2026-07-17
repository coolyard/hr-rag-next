import { type FC } from 'react';

export const PageSkeleton: FC = () => (
  <div className="flex flex-col gap-4 p-8 animate-pulse">
    <div className="h-12 bg-skeleton-bg rounded w-full" />
    <div className="h-64 bg-skeleton-bg rounded flex items-center justify-center text-text-tertiary">
      加载中...
    </div>
  </div>
);
