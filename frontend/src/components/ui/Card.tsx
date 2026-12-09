import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';

type CardSurface = 'default' | 'dark' | 'muted';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: CardSurface;
  interactive?: boolean;
  padding?: string;
  children: ReactNode;
}

const surfaceStyles: Record<CardSurface, CSSProperties> = {
  default: {
    backgroundColor: 'var(--color-bg-card)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-border)',
  },
  dark: {
    backgroundColor: 'var(--color-midnight-ink)',
    color: '#FFFFFF',
    border: '1px solid var(--color-dark-surface)',
  },
  muted: {
    backgroundColor: 'var(--color-bg-muted)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-border)',
  },
};

export function Card({
  surface = 'default',
  interactive = false,
  padding = '1.25rem',
  style,
  children,
  ...props
}: CardProps) {
  return (
    <div
      style={{
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-card)',
        padding,
        transition: interactive
          ? 'transform var(--duration-normal) var(--ease-standard), box-shadow var(--duration-normal) var(--ease-standard)'
          : undefined,
        cursor: interactive ? 'pointer' : undefined,
        ...surfaceStyles[surface],
        ...style,
      }}
      onMouseEnter={(e) => {
        if (interactive) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = 'var(--shadow-card-hover)';
        }
      }}
      onMouseLeave={(e) => {
        if (interactive) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-card)';
        }
      }}
      {...props}
    >
      {children}
    </div>
  );
}
