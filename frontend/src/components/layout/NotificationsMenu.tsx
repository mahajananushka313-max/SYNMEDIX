import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { INITIAL_NOTIFICATIONS, type AppNotification } from '../../data/shellData';
import { Badge } from '../ui';

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<'All' | AppNotification['category']>('All');
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const filtered = filter === 'All' ? notifications : notifications.filter((n) => n.category === filter);

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Notifications"
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '38px',
          height: '38px',
          borderRadius: 'var(--radius-control)',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-bg-card)',
          color: 'var(--color-text-primary)',
          cursor: 'pointer',
        }}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              minWidth: '18px',
              height: '18px',
              padding: '0 4px',
              borderRadius: '9999px',
              backgroundColor: 'var(--color-soft-coral)',
              color: '#FFFFFF',
              fontSize: '0.6875rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 8px)',
            width: '340px',
            maxWidth: '90vw',
            backgroundColor: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-card-hover)',
            zIndex: 90,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.85rem 1rem',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            <span className="section-heading" style={{ fontSize: '0.95rem' }}>
              Notifications
            </span>
            <button
              onClick={markAllRead}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                background: 'none',
                border: 'none',
                color: 'var(--color-electric-iris)',
                fontSize: '0.75rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <CheckCheck size={14} /> Mark all read
            </button>
          </div>

          <div style={{ display: 'flex', gap: '0.35rem', padding: '0.6rem 0.85rem', borderBottom: '1px solid var(--color-border)', flexWrap: 'wrap' }}>
            {(['All', 'Stockout', 'Expiry', 'Transfer', 'Procurement'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                style={{
                  padding: '0.2rem 0.55rem',
                  borderRadius: '9999px',
                  border: '1px solid var(--color-border)',
                  backgroundColor: filter === cat ? 'var(--color-midnight-ink)' : 'var(--color-bg-muted)',
                  color: filter === cat ? '#FFFFFF' : 'var(--color-text-secondary)',
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
            {filtered.map((item) => (
              <div
                key={item.id}
                onClick={() => {
                  markAsRead(item.id);
                  setOpen(false);
                  navigate(item.route);
                }}
                style={{
                  padding: '0.8rem 1rem',
                  borderBottom: '1px solid var(--color-border)',
                  backgroundColor: item.read ? 'transparent' : 'rgba(114, 241, 211, 0.08)',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{item.title}</span>
                  <Badge variant={item.category === 'Stockout' ? 'coral' : item.category === 'Expiry' ? 'lime' : 'iris'}>
                    {item.category}
                  </Badge>
                </div>
                <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{item.message}</p>
                <span style={{ fontSize: '0.6875rem', color: 'var(--color-text-secondary)' }}>{item.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
