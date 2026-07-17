export default function Loading() {
  return (
    <div className="flex flex-col gap-4 p-8 animate-pulse">
      <div className="h-12 bg-skeleton-bg rounded w-1/3" />
      <div className="h-64 bg-skeleton-bg rounded" />
      <div className="h-64 bg-skeleton-bg rounded" />
    </div>
  );
}
