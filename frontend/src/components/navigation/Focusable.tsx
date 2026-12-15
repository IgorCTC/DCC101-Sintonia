import React, { useRef, useEffect } from 'react';

interface FocusableProps {
  children: React.ReactNode;
  onActivate?: () => void;
  className?: string;
  autoFocus?: boolean;
}

export function Focusable({ children, onActivate, className, autoFocus }: FocusableProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onActivate?.();
    }
  };

  return (
    <div
      ref={ref}
      data-focusable="true"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`focus:ring-2 focus:ring-blue-500 focus:outline-none rounded-lg transition-all ${className ?? ''}`}
    >
      {children}
    </div>
  );
}