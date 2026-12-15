import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

interface FocusableProps {
  children?: ReactNode;
  onActivate?: () => void;
  className?: string;
  style?: CSSProperties;
  autoFocus?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
}

export function Focusable({
  children,
  onActivate,
  className = '',
  style,
  autoFocus,
  disabled,
  ariaLabel,
}: FocusableProps) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (autoFocus && !disabled) ref.current?.focus();
  }, [autoFocus, disabled]);

  return (
    <button
      ref={ref}
      type="button"
      data-focusable="true"
      disabled={disabled}
      aria-label={ariaLabel}
      style={style}
      onClick={() => onActivate?.()}
      onFocus={(e) =>
        e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
      }
      className={`relative cursor-pointer appearance-none text-left disabled:pointer-events-none disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}