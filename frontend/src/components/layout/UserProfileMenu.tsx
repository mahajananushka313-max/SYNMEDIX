
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Settings, Shield } from 'lucide-react';
import type { UserRole } from '../../config/navigation';
import { authService } from '../../services/authService';

interface UserProfileMenuProps {
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
}

const ROLES: UserRole[] = [
  'System Administrator',
  'Hospital Administrator',
  'Inventory Manager',
  'Procurement Officer',
];

export function UserProfileMenu({ role, onRoleChange }: UserProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const session = authService.getSession();
  const email = session?.email ?? 'User';
  const initials = email.slice(0, 2).toUpperCase();

  const handleSignOut = () => {
    authService.signOut();
    setOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.6rem',
          padding: '0.35rem 0.65rem',
          borderRadius: 'var(--radius-control)',
          border: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-bg-card)',
          cursor: 'pointer',
        }}
      >
        <span
          style={{
            width: '28px',
            height: '28px',
            borderRadius: '8px',
            backgroundColor: 'var(--color-midnight-ink)',
            color: 'var(--color-luminous-mint)',
            fontSize: '0.75rem',
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {initials}
        </span>
        <div style={{ textAlign: 'left', lineHeight: 1.2 }}>
          <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-primary)' }}>
            {email}
          </div>
          <div style={{ fontSize: '0.6875rem', color: 'var(--color-text-secondary)' }}>
            {role}
          </div>
        </div>
        <ChevronDown size={14} color="var(--color-text-secondary)" />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 'calc(100% + 8px)',
            width: '240px',
            backgroundColor: 'var(--color-bg-card)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--shadow-card-hover)',
            padding: '0.5rem',
            zIndex: 90,
          }}
        >
          <div style={{ padding: '0.4rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: 'var(--color-text-secondary)' }}>
            SWITCH ROLE (PREVIEW ONLY)
          </div>

          {ROLES.map((r) => (
            <button
              key={r}
              onClick={() => {
                onRoleChange(r);
                setOpen(false);
              }}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 0.6rem',
                border: 'none',
                borderRadius: '8px',
                backgroundColor: role === r ? 'var(--color-bg-muted)' : 'transparent',
                color: 'var(--color-text-primary)',
                fontSize: '0.8rem',
                fontWeight: role === r ? 600 : 400,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <Shield size={14} color={role === r ? 'var(--color-electric-iris)' : 'var(--color-text-secondary)'} />
              {r}
            </button>
          ))}

          <div style={{ height: '1px', backgroundColor: 'var(--color-border)', margin: '0.4rem 0' }} />

          <button
            onClick={() => {
              setOpen(false);
              navigate('/settings');
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.6rem',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: 'var(--color-text-primary)',
              fontSize: '0.8125rem',
              cursor: 'pointer',
            }}
          >
            <Settings size={15} /> Profile Settings
          </button>

          <button
            onClick={handleSignOut}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.5rem 0.6rem',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: 'var(--color-soft-coral)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
