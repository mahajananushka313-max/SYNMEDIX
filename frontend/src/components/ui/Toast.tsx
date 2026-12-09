import type { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ToastProps {
  message: string;
  variant?: 'mint' | 'coral' | 'iris';
  onClose?: () => void;
  icon?: ReactNode;
}

export function Toast({ message, variant = 'mint', onClose, icon }: ToastProps) {
  const accentMap = {
    mint: 'var(--color-luminous-mint)',
    coral: 'var(--color-soft-coral)',
    iris: 'var(--color-electric-iris)',
  };

  return (
    <div
      role="status"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-control)',
        backgroundColor: 'var(--color-midnight-ink)',
        color: '#FFFFFF',
        borderLeft: `4px solid ${accentMap[variant]}`,
        boxShadow: 'var(--shadow-card-hover)',
        fontSize: '0.875rem',
      }}
    >
      {icon}
      <span style={{ flex: 1 }}>{message}</span>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Dismiss notification"
          style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer', padding: 0 }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
