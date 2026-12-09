import type { CSSProperties } from 'react';

interface SynmedixLogoProps {
  variant?: 'full' | 'compact' | 'icon';
  theme?: 'dark' | 'light';
  size?: number;
}

export function SynmedixLogo({ variant = 'full', theme = 'dark', size = 36 }: SynmedixLogoProps) {
  const textColor = theme === 'dark' ? '#FFFFFF' : 'var(--color-midnight-ink)';
  const taglineColor = theme === 'dark' ? 'rgba(255, 255, 255, 0.56)' : 'var(--color-text-secondary)';
  const bgFill = theme === 'dark' ? '#22223A' : '#17172B';

  const containerStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.75rem',
    userSelect: 'none',
  };

  return (
    <div style={containerStyle} aria-label="SYNMEDIX">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ flexShrink: 0 }}
      >
        <rect width="40" height="40" rx="11" fill={bgFill} />
        <path d="M20 8V32M8 20H32" stroke="#2D2D4A" strokeWidth="4.5" strokeLinecap="round" />
        <path
          d="M10 20H14.8L17.8 13L22.2 27L25.2 20H30"
          stroke="#72F1D3"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="8.5" r="2.4" fill="#8C7CFF" />
        <circle cx="31.5" cy="20" r="2.4" fill="#72F1D3" />
        <circle cx="20" cy="31.5" r="2.4" fill="#8C7CFF" />
        <circle cx="8.5" cy="20" r="2.4" fill="#72F1D3" />
      </svg>

      {variant !== 'icon' && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
          <span
            className="font-display"
            style={{
              fontSize: variant === 'compact' ? '1rem' : '1.125rem',
              fontWeight: 800,
              letterSpacing: '0.04em',
              color: textColor,
            }}
          >
            SYNMEDIX
          </span>
          {variant === 'full' && (
            <span
              style={{
                fontSize: '0.6875rem',
                fontWeight: 500,
                letterSpacing: '0.03em',
                color: taglineColor,
                marginTop: '2px',
              }}
            >
              Predict. Connect. Prevent.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
