import React from 'react';

/**
 * Responsive container component that adapts layout to screen size
 */
export function ResponsiveContainer({ 
  children, 
  className = '' 
}: { 
  children: React.ReactNode; 
  className?: string 
}) {
  return (
    <div className={`w-full px-2 sm:px-4 md:px-6 lg:px-8 ${className}`}>
      {children}
    </div>
  );
}

/**
 * Responsive grid that changes columns based on screen size
 */
export function ResponsiveGrid({ 
  children, 
  cols = { sm: 1, md: 2, lg: 3 },
  gap = 'gap-4'
}: { 
  children: React.ReactNode; 
  cols?: { sm: number; md: number; lg: number };
  gap?: string;
}) {
  const gridClass = `grid grid-cols-${cols.sm} md:grid-cols-${cols.md} lg:grid-cols-${cols.lg} ${gap}`;
  
  return (
    <div className={`grid gap-4 sm:grid-cols-${cols.sm} md:grid-cols-${cols.md} lg:grid-cols-${cols.lg}`}>
      {children}
    </div>
  );
}

/**
 * Responsive flexbox component
 */
export function ResponsiveFlex({ 
  children, 
  direction = 'col',
  className = ''
}: { 
  children: React.ReactNode;
  direction?: 'row' | 'col';
  className?: string;
}) {
  return (
    <div className={`flex flex-col md:flex-${direction} ${className}`}>
      {children}
    </div>
  );
}

/**
 * Mobile drawer overlay for showing panels on small screens
 */
export function MobileDrawer({ 
  isOpen, 
  onClose, 
  children,
  title = ''
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  children: React.ReactNode;
  title?: string;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Drawer */}
      <div className="absolute bottom-0 left-0 right-0 bg-temple-bg border-t border-temple-border rounded-t-2xl max-h-[80vh] overflow-y-auto animate-in slide-in-from-bottom-5">
        <div className="sticky top-0 bg-temple-bg border-b border-temple-border px-4 py-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-temple-gold">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-200 transition-colors"
          >
            ✕
          </button>
        </div>
        <div className="p-4">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Mobile-optimized tab navigation
 */
export function MobileTabs({ 
  tabs, 
  activeTab, 
  onTabChange 
}: {
  tabs: { label: string; id: string }[];
  activeTab: string;
  onTabChange: (id: string) => void;
}) {
  return (
    <div className="w-full overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0">
      <div className="flex gap-2 min-w-min">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap transition-all text-sm font-medium ${
              activeTab === tab.id
                ? 'bg-temple-gold text-black'
                : 'bg-temple-panel border border-temple-border text-gray-300 hover:border-temple-gold'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Responsive text sizing
 */
export function ResponsiveText({ 
  children, 
  size = 'base' 
}: { 
  children: React.ReactNode; 
  size?: 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl';
}) {
  const sizeMap = {
    xs: 'text-xs sm:text-sm',
    sm: 'text-sm md:text-base',
    base: 'text-base md:text-lg',
    lg: 'text-lg md:text-xl',
    xl: 'text-xl md:text-2xl',
    '2xl': 'text-2xl md:text-3xl',
  };

  return <span className={sizeMap[size]}>{children}</span>;
}

/**
 * Hide/Show component based on breakpoint
 */
export function ResponsiveHide({ 
  children, 
  on = 'mobile' 
}: { 
  children: React.ReactNode; 
  on?: 'mobile' | 'tablet' | 'desktop';
}) {
  const hideClass = {
    mobile: 'hidden sm:block',
    tablet: 'hidden md:block',
    desktop: 'hidden lg:block',
  };

  return <div className={hideClass[on]}>{children}</div>;
}

/**
 * Show only on specific breakpoint
 */
export function ResponsiveShow({ 
  children, 
  on = 'mobile' 
}: { 
  children: React.ReactNode; 
  on?: 'mobile' | 'tablet' | 'desktop';
}) {
  const showClass = {
    mobile: 'sm:hidden',
    tablet: 'md:hidden',
    desktop: 'lg:hidden',
  };

  return <div className={showClass[on]}>{children}</div>;
}
