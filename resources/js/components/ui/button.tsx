import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-colors duration-200 focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-[#7F2B2B] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer',
    {
        variants: {
            variant: {
                default: 'bg-[#1C1917] text-[#FAF8F5] hover:bg-[#332E2A]',
                destructive: 'bg-[#B91C1C] text-[#FAF8F5] hover:bg-[#991B1B]',
                outline: 'border border-[#E5DFD5] bg-white text-[#1C1917] hover:bg-[#F2EDE4]',
                secondary: 'bg-[#F2EDE4] text-[#1C1917] hover:bg-[#E5DFD5]',
                ghost: 'text-[#1C1917] hover:bg-[#F2EDE4]',
                link: 'text-[#7F2B2B] underline-offset-4 hover:underline',
            },
            size: {
                default: 'h-10 px-4 py-2',
                sm: 'h-9 rounded-sm px-3 text-xs',
                lg: 'h-11 rounded-sm px-7',
                icon: 'h-9 w-9',
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
        },
    },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});
Button.displayName = 'Button';

export { Button, buttonVariants };
