export default function AuthenticatedLoading() {
  return (
    <div className="flex flex-col gap-4 p-8 animate-pulse">
      <div className="h-12 bg-skeleton-bg rounded" />
      <div className="h-12 bg-skeleton-bg rounded w-2/3" />
      <div className="h-96 bg-skeleton-bg rounded" />
    </div>
  );
}
