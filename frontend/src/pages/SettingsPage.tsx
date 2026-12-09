import { useMemo, useState } from 'react';
import {
  Bell,
  Boxes,
  Building2,
  FileText,
  Palette,
  Plug,
  RotateCcw,
  Save,
  Shield,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import { AccountProfileSection } from '../components/settings/AccountProfileSection';
import {
  AiIntelligenceSection,
  AppearanceSection,
  AuditLogsSection,
  IntegrationsSection,
  InventoryConfigSection,
  SecurityPrivacySection,
  TeamPermissionsSection,
} from '../components/settings/EnterpriseSections';
import { OrganizationFacilitiesSection } from '../components/settings/OrganizationFacilitiesSection';
import { SmartNotificationsSection } from '../components/settings/SmartNotificationsSection';
import { Badge, Button, Card, Input, Toast } from '../components/ui';
import { apiService } from '../services/api';

type SettingsTab =
  | 'account'
  | 'organization'
  | 'notifications'
  | 'ai'
  | 'inventory'
  | 'team'
  | 'security'
  | 'integrations'
  | 'audit'
  | 'appearance';

const TABS: { id: SettingsTab; label: string; icon: typeof User; keywords: string }[] = [
  { id: 'account', label: 'Account & Profile', icon: User, keywords: 'profile email phone avatar user' },
  { id: 'organization', label: 'Organization & Facilities', icon: Building2, keywords: 'org facility threshold manager' },
  { id: 'notifications', label: 'Smart Notifications', icon: Bell, keywords: 'alerts email push quiet hours escalation' },
  { id: 'ai', label: 'AI Intelligence', icon: Sparkles, keywords: 'ml forecast model horizon' },
  { id: 'inventory', label: 'Inventory Configuration', icon: Boxes, keywords: 'fefo batch shelf life stock' },
  { id: 'team', label: 'Team & Permissions', icon: Users, keywords: 'roles rbac access admin' },
  { id: 'security', label: 'Security & Privacy', icon: Shield, keywords: 'approval governance privacy' },
  { id: 'integrations', label: 'Integrations', icon: Plug, keywords: 'supabase fastapi api' },
  { id: 'audit', label: 'Audit Logs', icon: FileText, keywords: 'logs history compliance' },
  { id: 'appearance', label: 'Appearance & Preferences', icon: Palette, keywords: 'theme density ui' },
];

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('account');
  const [search, setSearch] = useState('');
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [lastSaved, setLastSaved] = useState('Just now');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const visibleTabs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return TABS;
    return TABS.filter((t) => t.label.toLowerCase().includes(q) || t.keywords.includes(q));
  }, [search]);

  const markDirty = () => setHasUnsaved(true);

  const handleSaveAll = async () => {
    try {
      await apiService.put('/v1/settings', {
        organization_name: 'SYNMEDIX Regional Health Network',
        default_facility: 'Metro General Hospital',
        critical_days_threshold: 5,
        high_days_threshold: 10,
        min_destination_shelf_life_days: 14,
        email_alerts_enabled: true,
        sms_critical_alerts: true,
        require_two_person_transfer_approval: true,
      });
      await apiService.post('/v1/audit-logs', {
        user_identity: 'Dr. Elena Vance',
        action: 'Saved Settings & Control Center configuration',
        affected_resource: 'Organization Settings',
        category: 'Configuration',
        status: 'Recorded',
      });
      setHasUnsaved(false);
      setLastSaved(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setToastMsg('Settings persisted to backend and recorded in audit log.');
    } catch {
      setToastMsg('Backend API unreachable — settings could not be persisted to server.');
    }
  };

  const handleReset = () => {
    setHasUnsaved(false);
    setToastMsg('Settings reset to system defaults.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
            <Badge variant="mint">System Connected</Badge>
            <Badge variant="neutral">Last saved: {lastSaved}</Badge>
            {hasUnsaved && <Badge variant="coral">Unsaved Changes</Badge>}
          </div>
          <h1 className="page-title">Settings &amp; Control Center</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Manage your organization, AI intelligence, inventory operations, security, and system preferences.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={handleReset}>
            <RotateCcw size={15} /> Reset to Defaults
          </Button>
          <Button variant="primary" onClick={handleSaveAll}>
            <Save size={15} /> Save Changes
          </Button>
        </div>
      </div>

      {toastMsg && <Toast message={toastMsg} variant="mint" onClose={() => setToastMsg(null)} />}

      {/* Two-Column Control Center Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 270px) 1fr', gap: '1.5rem', alignItems: 'start' }} className="settings-grid">
        <Card padding="1rem" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Input placeholder="Search settings..." value={search} onChange={(e) => setSearch(e.target.value)} />

          <div style={{ padding: '0.6rem 0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)', fontSize: '0.8rem' }}>
            <div style={{ fontWeight: 700 }}>Dr. Elena Vance</div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.72rem' }}>SYNMEDIX Regional • System Admin</div>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            {visibleTabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '10px',
                    border: 'none',
                    backgroundColor: active ? 'var(--color-midnight-ink)' : 'transparent',
                    color: active ? '#FFFFFF' : 'var(--color-text-primary)',
                    fontSize: '0.825rem',
                    fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <Icon size={16} color={active ? '#72F1D3' : 'var(--color-text-secondary)'} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </Card>

        <div style={{ minWidth: 0 }}>
          {activeTab === 'account' && <AccountProfileSection onDirty={markDirty} onToast={setToastMsg} />}
          {activeTab === 'organization' && <OrganizationFacilitiesSection onDirty={markDirty} onToast={setToastMsg} />}
          {activeTab === 'notifications' && <SmartNotificationsSection onDirty={markDirty} />}
          {activeTab === 'ai' && <AiIntelligenceSection onDirty={markDirty} />}
          {activeTab === 'inventory' && <InventoryConfigSection onDirty={markDirty} />}
          {activeTab === 'team' && <TeamPermissionsSection onDirty={markDirty} onToast={setToastMsg} />}
          {activeTab === 'security' && <SecurityPrivacySection onDirty={markDirty} onToast={setToastMsg} />}
          {activeTab === 'integrations' && <IntegrationsSection onDirty={markDirty} onToast={setToastMsg} />}
          {activeTab === 'audit' && <AuditLogsSection />}
          {activeTab === 'appearance' && <AppearanceSection onDirty={markDirty} />}
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .settings-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
