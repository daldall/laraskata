import * as React from 'react';

import { cn } from '@/lib/utils';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(({ className, ...props }, ref) => (
    <textarea
        ref={ref}
        className={cn(
            'flex min-h-20 w-full rounded-sm border border-[#E5DFD5] bg-white px-3 py-2 text-sm text-[#1C1917] placeholder:text-[#57534E]/60 focus-visible:border-[#7F2B2B] focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50',
            className,
        )}
        {...props}
    />
));

Textarea.displayName = 'Textarea';

export { Textarea };
