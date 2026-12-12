import { Skeleton } from "@/components/ui/skeleton";

function SkeletonBox({ className = "" }) {
  return <Skeleton className={`rounded-lg ${className}`} />;
}

function SkeletonText({ className = "w-full h-4" }) {
  return <SkeletonBox className={className} />;
}

export function SkeletonProductCard() {
  return (
    <div className="p-3.5 rounded-xl bg-card border border-border space-y-3.5">
      <SkeletonBox className="aspect-[4/3] w-full rounded-lg" />
      <div className="space-y-2">
        <SkeletonText className="w-1/3 h-3" />
        <SkeletonText className="w-4/5 h-4" />
        <div className="flex items-center justify-between pt-1">
          <SkeletonText className="w-1/3 h-4" />
          <SkeletonText className="w-10 h-3" />
        </div>
      </div>
      <SkeletonBox className="w-full h-9 rounded-lg" />
    </div>
  );
}

export function SkeletonListItem() {
  return (
    <div className="flex gap-4 p-4 sm:p-5">
      <SkeletonBox className="h-5 w-5 rounded shrink-0 mt-1" />
      <SkeletonBox className="h-20 w-20 sm:h-24 sm:w-24 rounded-lg shrink-0" />
      <div className="flex-1 min-w-0 space-y-2.5">
        <SkeletonText className="w-3/4 h-4" />
        <SkeletonText className="w-1/2 h-3" />
        <SkeletonText className="w-1/3 h-5 mt-3" />
      </div>
    </div>
  );
}

export function SkeletonOrderCard() {
  return (
    <div className="bg-card rounded-xl border border-border p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-2.5 flex-1">
        <div className="flex items-center gap-3">
          <SkeletonText className="w-28 h-5" />
          <SkeletonBox className="w-16 h-5 rounded-full" />
        </div>
        <SkeletonText className="w-40 h-3" />
        <SkeletonText className="w-32 h-3" />
      </div>
      <SkeletonBox className="w-28 h-9 rounded-lg" />
    </div>
  );
}

export function SkeletonProfileCard() {
  return (
    <div className="bg-card border border-border rounded-xl p-6 sm:p-8 space-y-5">
      <div className="flex justify-between items-center">
        <div className="space-y-2">
          <SkeletonText className="w-40 h-5" />
          <SkeletonText className="w-56 h-3" />
        </div>
        <SkeletonBox className="w-16 h-9 rounded-lg" />
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="space-y-1.5">
            <SkeletonText className="w-16 h-3" />
            <SkeletonText className="w-32 h-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function SkeletonStatCard() {
  return (
    <div className="bg-card border border-border rounded-xl p-5 text-center space-y-2">
      <SkeletonBox className="w-8 h-8 mx-auto rounded-lg" />
      <SkeletonText className="w-8 h-6 mx-auto" />
      <SkeletonText className="w-14 h-3 mx-auto" />
    </div>
  );
}

export { SkeletonBox, SkeletonText };
export default SkeletonBox;
