import { cn } from '@/lib/utils';

// shadcn Skeleton, school skin.
function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('animate-pulse rounded-xl bg-navy-100/70', className)} {...props} />;
}

export { Skeleton };
