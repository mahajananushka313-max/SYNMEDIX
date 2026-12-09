import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ai' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, CSSProperties> = {
  primary: {
    backgroundColor: 'var(--color-midnight-ink)',
    color: '#FFFFFF',
    border: '1px solid var(--color-midnight-ink)',
  },
  secondary: {
    backgroundColor: 'var(--color-bg-card)',
    color: 'var(--color-text-primary)',
    border: '1px solid var(--color-border)',
  },
  ai: {
    backgroundColor: 'var(--color-electric-iris)',
    color: '#FFFFFF',
    border: '1px solid var(--color-electric-iris)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--color-text-secondary)',
    border: '1px solid transparent',
  },
  danger: {
    backgroundColor: 'var(--color-soft-coral)',
    color: '#FFFFFF',
    border: '1px solid var(--color-soft-coral)',
  },
};

const sizeStyles: Record<ButtonSize, CSSProperties> = {
  sm: { padding: '0.4rem 0.75rem', fontSize: '0.8125rem' },
  md: { padding: '0.55rem 1.05rem', fontSize: '0.875rem' },
  lg: { padding: '0.75rem 1.35rem', fontSize: '0.9375rem' },
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  style,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || isLoading}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        fontFamily: 'var(--font-sans)',
        fontWeight: 600,
        borderRadius: 'var(--radius-control)',
        cursor: disabled || isLoading ? 'not-allowed' : 'pointer',
        opacity: disabled || isLoading ? 0.6 : 1,
        transition: 'transform var(--duration-fast) var(--ease-standard), opacity var(--duration-fast) var(--ease-standard), box-shadow var(--duration-fast) var(--ease-standard)',
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...style,
      }}
      {...props}
    >
      {isLoading ? 'Processing...' : children}
    </button>
  );
}
