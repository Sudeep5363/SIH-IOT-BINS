import React from 'react';

/**
 * Skeleton loading component for bin cards
 * Shows animated placeholder while loading actual data
 */
export function BinSkeleton() {
  return (
    <div className="p-4 bg-temple-panel rounded-lg border border-temple-border animate-pulse">
      <div className="h-6 bg-temple-border/50 rounded w-24 mb-4"></div>
      <div className="space-y-3">
        <div className="h-4 bg-temple-border/50 rounded w-full"></div>
        <div className="h-2 bg-temple-border/50 rounded w-full"></div>
        <div className="flex gap-2">
          <div className="h-4 bg-temple-border/50 rounded flex-1"></div>
          <div className="h-4 bg-temple-border/50 rounded flex-1"></div>
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton loading component for panel headers
 */
export function PanelHeaderSkeleton() {
  return (
    <div className="flex items-center justify-between mb-4 animate-pulse">
      <div className="h-6 bg-temple-border/50 rounded w-32"></div>
      <div className="h-6 bg-temple-border/50 rounded w-16"></div>
    </div>
  );
}

/**
 * Skeleton loading component for log entries
 */
export function LogEntrySkeleton() {
  return (
    <div className="p-3 bg-temple-panel/50 rounded border border-temple-border/20 animate-pulse">
      <div className="flex gap-3">
        <div className="h-3 bg-temple-border/50 rounded w-24 flex-shrink-0"></div>
        <div className="flex-1">
          <div className="h-3 bg-temple-border/50 rounded w-full"></div>
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton loading component for stat cards
 */
export function StatCardSkeleton() {
  return (
    <div className="p-4 bg-temple-panel rounded-lg border border-temple-border animate-pulse">
      <div className="h-4 bg-temple-border/50 rounded w-20 mb-3"></div>
      <div className="h-8 bg-temple-border/50 rounded w-32"></div>
    </div>
  );
}

/**
 * Skeleton loading component for detection overlay
 */
export function DetectionOverlaySkeleton() {
  return (
    <div className="space-y-2 animate-pulse">
      <div className="h-6 bg-temple-border/50 rounded w-40"></div>
      <div className="h-4 bg-temple-border/50 rounded w-32"></div>
    </div>
  );
}

/**
 * Loading spinner component
 */
export function LoadingSpinner({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div className={`${sizeClasses[size]} ${className}`}>
      <svg
        className="animate-spin h-full w-full text-temple-gold"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
    </div>
  );
}

/**
 * Full page loading indicator
 */
export function FullPageLoader() {
  return (
    <div className="fixed inset-0 bg-temple-bg/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="text-center">
        <LoadingSpinner size="lg" className="mx-auto mb-4" />
        <p className="text-temple-gold text-lg font-semibold">Loading...</p>
      </div>
    </div>
  );
}

/**
 * Grid of skeleton loaders
 */
export function SkeletonGrid({ count = 6, children }: { count?: number; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>{children}</div>
      ))}
    </div>
  );
}
