interface AiIndicatorProps {
  label?: string;
}

export function AiIndicator({ label = 'AI Engine Active' }: AiIndicatorProps) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.3rem 0.7rem',
        borderRadius: 'var(--radius-pill)',
        backgroundColor: 'rgba(140, 124, 255, 0.12)',
        border: '1px solid rgba(140, 124, 255, 0.28)',
        fontSize: '0.75rem',
        fontWeight: 600,
        color: '#4E3EC7',
      }}
    >
      <span
        className="ai-pulse-dot"
        style={{
          width: '8px',
          height: '8px',
          borderRadius: '50%',
          backgroundColor: 'var(--color-electric-iris)',
        }}
      />
      {label}
    </div>
  );
}
