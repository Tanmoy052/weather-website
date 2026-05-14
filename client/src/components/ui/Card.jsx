import { cn } from '../../utils/helpers';

export function Card({ children, className, hover = false }) {
  return (
    <div className={cn(
      'glass-card',
      hover && 'hover:bg-white/10 hover:border-white/20 transition-all duration-300',
      className
    )}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className }) {
  return (
    <div className={cn('px-6 pt-6', className)}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className }) {
  return (
    <h3 className={cn('text-xl font-bold text-white', className)}>
      {children}
    </h3>
  );
}

export function CardContent({ children, className }) {
  return (
    <div className={cn('p-6', className)}>
      {children}
    </div>
  );
}

export function CardFooter({ children, className }) {
  return (
    <div className={cn('px-6 pb-6 pt-0', className)}>
      {children}
    </div>
  );
}
