import { cn } from '../../utils/helpers';

export function Skeleton({ className, variant = 'text' }) {
  const variants = {
    text: 'h-4 rounded',
    title: 'h-8 rounded-lg',
    avatar: 'w-12 h-12 rounded-full',
    card: 'w-full h-32 rounded-2xl',
    thumbnail: 'w-full aspect-video rounded-xl'
  };

  return (
    <div
      className={cn(
        'bg-white/5 animate-pulse',
        variants[variant],
        className
      )}
    />
  );
}

export function WeatherCardSkeleton() {
  return (
    <div className="glass-card p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton variant="title" className="w-32" />
          <Skeleton className="w-24" />
        </div>
        <Skeleton variant="avatar" className="w-20 h-20" />
      </div>
      <div className="space-y-2">
        <Skeleton variant="title" className="w-20" />
        <Skeleton className="w-full" />
        <Skeleton className="w-3/4" />
      </div>
    </div>
  );
}

export function HourlyForecastSkeleton() {
  return (
    <div className="glass-card p-6">
      <Skeleton variant="title" className="w-40 mb-4" />
      <div className="flex gap-4 overflow-x-auto pb-2">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="flex-shrink-0 w-20 space-y-3">
            <Skeleton className="w-full" />
            <Skeleton variant="avatar" className="w-10 h-10 mx-auto" />
            <Skeleton className="w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
