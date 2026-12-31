import * as React from 'react';
import { cn } from '@/lib/utils';

// shadcn Input, school skin.
const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-[15px] text-slate-800 placeholder:text-slate-400 transition focus:outline-none focus:border-navy-600 focus:ring-2 focus:ring-navy-600/30 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export { Input };
