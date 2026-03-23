export const SkuListSkeleton = () => (
  <div className="flex flex-col gap-3 flex-1 px-3 py-3">
    {Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="h-10 rounded-lg bg-gray-100 animate-pulse" />
    ))}
  </div>
);
