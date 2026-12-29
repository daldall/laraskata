import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
    'inline-flex items-center rounded-sm border px-2 py-0.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors',
    {
        variants: {
            variant: {
                default: 'border-[#1C1917] bg-[#1C1917] text-[#FAF8F5]',
                secondary: 'border-[#E5DFD5] bg-[#F2EDE4] text-[#57534E]',
                destructive: 'border-[#B91C1C]/30 bg-[#B91C1C]/10 text-[#B91C1C]',
                outline: 'border-[#E5DFD5] bg-white text-[#1C1917]',
                published: 'border-[#166534]/30 bg-[#166534]/10 text-[#166534]',
                burgundy: 'border-[#7F2B2B]/30 bg-[#7F2B2B]/10 text-[#7F2B2B]',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
    return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
