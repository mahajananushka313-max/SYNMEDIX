import { useState, type ReactNode } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
}

export function Tooltip({ content, children }: TooltipProps) {
  const [visible, setVisible] = useState(false);

  return (
    <span
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 6px)',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'var(--color-midnight-ink)',
            color: '#FFFFFF',
            fontSize: '0.75rem',
            fontWeight: 500,
            padding: '0.35rem 0.65rem',
            borderRadius: '8px',
            whiteSpace: 'nowrap',
            zIndex: 50,
            boxShadow: 'var(--shadow-card)',
          }}
        >
          {content}
        </span>
      )}
    </span>
  );
}
