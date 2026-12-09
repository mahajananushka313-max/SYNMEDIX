import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Menu, Plus, Search, X } from 'lucide-react';
import { ALL_NAV_ITEMS, NAV_SECTIONS, type UserRole } from '../../config/navigation';
import { SynmedixLogo } from '../brand/SynmedixLogo';
import { Button, Tooltip } from '../ui';
import { GlobalSearchModal } from './GlobalSearchModal';
import { NotificationsMenu } from './NotificationsMenu';
import { UserProfileMenu } from './UserProfileMenu';

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [role, setRole] = useState<UserRole>('System Administrator');

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentNav = useMemo(
    () => ALL_NAV_ITEMS.find((item) => item.to === location.pathname),
    [location.pathname]
  );

  const visibleSections = useMemo(
    () =>
      NAV_SECTIONS.map((section) => ({
        ...section,
        items: section.items.filter((item) => !item.roles || item.roles.includes(role)),
      })).filter((section) => section.items.length > 0),
    [role]
  );

  const sidebarWidth = collapsed ? '80px' : '264px';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-bg-main)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="desktop-sidebar"
        style={{
          width: sidebarWidth,
          backgroundColor: 'var(--color-midnight-ink)',
          color: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '1.25rem 0.85rem',
          transition: 'width var(--duration-normal) var(--ease-standard)',
          position: 'sticky',
          top: 0,
          height: '100vh',
          flexShrink: 0,
          overflowY: 'auto',
        }}
      >
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: collapsed ? 'center' : 'space-between',
              marginBottom: '1.5rem',
              paddingInline: '0.25rem',
            }}
          >
            <SynmedixLogo variant={collapsed ? 'icon' : 'full'} theme="dark" />
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {visibleSections.map((section) => (
              <div key={section.title}>
                {!collapsed && (
                  <div
                    style={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color: 'rgba(255, 255, 255, 0.42)',
                      padding: '0 0.75rem 0.4rem',
                    }}
                  >
                    {section.title}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                  {section.items.map(({ to, label, icon: Icon }) => {
                    const link = (
                      <NavLink
                        key={to}
                        to={to}
                        style={({ isActive }) => ({
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: collapsed ? 'center' : 'flex-start',
                          gap: '0.75rem',
                          padding: '0.6rem 0.75rem',
                          borderRadius: 'var(--radius-control)',
                          textDecoration: 'none',
                          fontSize: '0.85rem',
                          fontWeight: isActive ? 600 : 500,
                          color: isActive ? 'var(--color-midnight-ink)' : 'rgba(255, 255, 255, 0.74)',
                          backgroundColor: isActive ? 'var(--color-luminous-mint)' : 'transparent',
                          transition: 'all var(--duration-fast) var(--ease-standard)',
                        })}
                      >
                        <Icon size={17} style={{ flexShrink: 0 }} />
                        {!collapsed && <span>{label}</span>}
                      </NavLink>
                    );

                    return collapsed ? (
                      <Tooltip key={to} content={label}>
                        {link}
                      </Tooltip>
                    ) : (
                      link
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1.5rem' }}>
          {!collapsed && (
            <div
              style={{
                padding: '0.7rem',
                borderRadius: 'var(--radius-control)',
                backgroundColor: 'var(--color-dark-surface)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
              }}
            >
              <span
                style={{
                  width: '30px',
                  height: '30px',
                  borderRadius: '8px',
                  backgroundColor: 'var(--color-luminous-mint)',
                  color: 'var(--color-midnight-ink)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                DR
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Dr. Elena Vance
                </div>
                <div style={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.6)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {role}
                </div>
              </div>
            </div>
          )}

          <button
            onClick={() => setCollapsed((prev) => !prev)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              padding: '0.55rem',
              borderRadius: 'var(--radius-control)',
              border: '1px solid var(--color-dark-surface)',
              backgroundColor: 'var(--color-dark-surface)',
              color: 'rgba(255, 255, 255, 0.85)',
              cursor: 'pointer',
            }}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            {!collapsed && <span style={{ fontSize: '0.8rem' }}>Collapse</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            padding: '0.9rem 1.75rem',
            borderBottom: '1px solid var(--color-border)',
            backgroundColor: 'var(--color-bg-card)',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="mobile-menu-btn"
              style={{
                display: 'none',
                background: 'none',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
                padding: '0.4rem',
                cursor: 'pointer',
              }}
            >
              <Menu size={18} />
            </button>
            <div>
              <div style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                SYNMEDIX / {currentNav?.section ?? 'Workspace'} / {currentNav?.label ?? 'Page'}
              </div>
              <div className="font-display" style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--color-text-primary)' }}>
                {currentNav?.label ?? 'SYNMEDIX'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setSearchOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 0.75rem',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-muted)',
                color: 'var(--color-text-secondary)',
                fontSize: '0.8125rem',
                cursor: 'pointer',
              }}
            >
              <Search size={15} />
              <span>Search...</span>
              <kbd
                style={{
                  fontSize: '0.6875rem',
                  padding: '0.1rem 0.35rem',
                  borderRadius: '4px',
                  backgroundColor: 'var(--color-bg-card)',
                  border: '1px solid var(--color-border)',
                }}
              >
                Ctrl+K
              </kbd>
            </button>

            <Button size="sm" variant="ai" onClick={() => navigate('/redistribution')}>
              <Plus size={15} /> New Transfer
            </Button>

            <NotificationsMenu />
            <UserProfileMenu role={role} onRoleChange={setRole} />
          </div>
        </header>

        <main key={location.pathname} className="page-transition" style={{ padding: '1.75rem', flex: 1 }}>
          {children}
        </main>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(23, 23, 43, 0.55)',
            zIndex: 100,
            display: 'flex',
          }}
          onClick={() => setMobileOpen(false)}
        >
          <div
            style={{
              width: '270px',
              backgroundColor: 'var(--color-midnight-ink)',
              color: '#FFFFFF',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <SynmedixLogo variant="compact" theme="dark" />
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                style={{ background: 'none', border: 'none', color: '#FFFFFF', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {visibleSections.map((section) => (
                <div key={section.title}>
                  <div style={{ fontSize: '0.65rem', fontWeight: 700, color: 'rgba(255,255,255,0.45)', marginBottom: '0.35rem' }}>
                    {section.title}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    {section.items.map(({ to, label, icon: Icon }) => (
                      <NavLink
                        key={to}
                        to={to}
                        onClick={() => setMobileOpen(false)}
                        style={({ isActive }) => ({
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.6rem 0.75rem',
                          borderRadius: 'var(--radius-control)',
                          textDecoration: 'none',
                          fontSize: '0.85rem',
                          fontWeight: isActive ? 600 : 500,
                          color: isActive ? 'var(--color-midnight-ink)' : 'rgba(255, 255, 255, 0.78)',
                          backgroundColor: isActive ? 'var(--color-luminous-mint)' : 'transparent',
                        })}
                      >
                        <Icon size={17} />
                        <span>{label}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      <style>{`
        @media (max-width: 900px) {
          .desktop-sidebar { display: none !important; }
          .mobile-menu-btn { display: inline-flex !important; }
        }
      `}</style>
    </div>
  );
}
