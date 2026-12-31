import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '@/lib/utils';

// shadcn Badge, school skin.
const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide transition-colors',
  {
    variants: {
      variant: {
        live: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
        hidden: 'bg-red-50 text-red-600 ring-1 ring-red-200',
        saffron: 'bg-saffron text-navy-950',
        navy: 'bg-navy-700 text-white',
        soft: 'bg-navy-50 text-navy-800 ring-1 ring-navy-100',
      },
    },
    defaultVariants: { variant: 'soft' },
  }
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
