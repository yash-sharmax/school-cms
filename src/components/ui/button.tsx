import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '@/lib/utils';

// shadcn Button, re-skinned for the school: deep navy / saffron,
// a cut corner on the primary action (the school's own shape language).
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-navy-700 text-white shadow-soft hover:bg-navy-800 active:translate-y-px [clip-path:polygon(0_0,calc(100%-10px)_0,100%_10px,100%_100%,10px_100%,0_calc(100%-10px))]',
        saffron:
          'bg-saffron text-navy-950 shadow-soft hover:bg-saffron-light hover:-translate-y-0.5 [clip-path:polygon(0_0,calc(100%-10px)_0,100%_10px,100%_100%,10px_100%,0_calc(100%-10px))]',
        outline:
          'border border-navy-200 bg-white text-navy-800 rounded-xl hover:border-navy-600 hover:bg-navy-50',
        ghost: 'text-navy-800 rounded-xl hover:bg-navy-50',
        danger: 'bg-clay text-white rounded-xl hover:bg-red-700',
        glass:
          'bg-white/10 text-white ring-1 ring-white/25 backdrop-blur rounded-full hover:bg-white/20',
      },
      size: {
        default: 'h-11 px-5 text-[15px]',
        sm: 'h-9 px-3.5 text-sm rounded-lg',
        lg: 'h-12 px-7 text-base',
        icon: 'h-10 w-10 rounded-full',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
