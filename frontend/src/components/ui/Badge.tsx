import type { CSSProperties, ReactNode } from 'react';

type BadgeVariant = 'mint' | 'iris' | 'lime' | 'coral' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

const badgeStyles: Record<BadgeVariant, CSSProperties> = {
  mint: {
    backgroundColor: 'rgba(114, 241, 211, 0.18)',
    color: '#0D6E59',
    border: '1px solid rgba(114, 241, 211, 0.45)',
  },
  iris: {
    backgroundColor: 'rgba(140, 124, 255, 0.15)',
    color: '#4E3EC7',
    border: '1px solid rgba(140, 124, 255, 0.35)',
  },
  lime: {
    backgroundColor: 'rgba(215, 243, 107, 0.28)',
    color: '#4B5D09',
    border: '1px solid rgba(215, 243, 107, 0.55)',
  },
  coral: {
    backgroundColor: 'rgba(255, 128, 107, 0.16)',
    color: '#B8321F',
    border: '1px solid rgba(255, 128, 107, 0.4)',
  },
  neutral: {
    backgroundColor: 'var(--color-bg-muted)',
    color: 'var(--color-text-secondary)',
    border: '1px solid var(--color-border)',
  },
};

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.35rem',
        padding: '0.2rem 0.6rem',
        borderRadius: 'var(--radius-pill)',
        fontSize: '0.75rem',
        fontWeight: 600,
        lineHeight: 1.4,
        ...badgeStyles[variant],
      }}
    >
      {children}
    </span>
  );
}
