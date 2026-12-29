import * as React from 'react';

import { cn } from '@/lib/utils';

interface SwitchProps extends Omit<React.ComponentProps<'button'>, 'onChange' | 'onClick'> {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(({ className, checked, onCheckedChange, disabled, ...props }, ref) => (
    <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
            'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-[#E5DFD5] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7F2B2B] disabled:cursor-not-allowed disabled:opacity-50',
            checked ? 'bg-[#7F2B2B]' : 'bg-[#E5DFD5]',
            className,
        )}
        {...props}
    >
        <span
            className={cn(
                'pointer-events-none inline-block size-4 rounded-full bg-white transition-transform',
                checked ? 'translate-x-5' : 'translate-x-1',
            )}
        />
    </button>
));

Switch.displayName = 'Switch';

export { Switch };
