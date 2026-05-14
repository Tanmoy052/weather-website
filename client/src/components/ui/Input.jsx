import { forwardRef } from 'react';
import { cn } from '../../utils/helpers';

export const Input = forwardRef(({
  className,
  error,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  ...props
}, ref) => {
  return (
    <div className="relative">
      {LeftIcon && (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
          <LeftIcon className="w-5 h-5" />
        </div>
      )}
      <input
        ref={ref}
        className={cn(
          'glass-input',
          LeftIcon && 'pl-11',
          RightIcon && 'pr-11',
          error && 'border-red-500/50 focus:ring-red-500/50',
          className
        )}
        {...props}
      />
      {RightIcon && (
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
          <RightIcon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';
