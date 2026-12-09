import { useState } from 'react';
import { Activity, CheckCircle2, Download, Eye, Lock, RefreshCw, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { apiService } from '../../services/api';
import { Badge, Button, Card, Input, Modal, Select } from '../ui';

interface SectionProps {
  onDirty: () => void;
  onToast?: (msg: string) => void;
}

export function AiIntelligenceSection({ onDirty }: SectionProps) {
  const [horizon, setHorizon] = useState('30');
  const [sensitivity, setSensitivity] = useState('Balanced');
  const [updateFreq, setUpdateFreq] = useState('Daily');
  const [showConfidence, setShowConfidence] = useState(true);
  const [showExplanations, setShowExplanations] = useState(true);
  const [requireApproval, setRequireApproval] = useState(true);
  const [allowOverride, setAllowOverride] = useState(true);

  const approvalHistory = [
    { id: 'TRF-2088', decision: 'Approved', reviewer: 'Dr. Elena Vance', time: '2026-12-09 11:30' },
    { id: 'TRF-2084', decision: 'Rejected', reviewer: 'Metro General Admin', time: '2026-12-08 17:15' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Card surface="dark" padding="1.5rem">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <div className="metric-label" style={{ color: '#72F1D3' }}>Model Information</div>
            <h2 className="section-heading" style={{ color: '#FFFFFF', marginTop: '0.2rem' }}>
              SYNMEDIX Forecasting Engine (RandomForestRegressor)
            </h2>
          </div>
          <Badge variant="mint">Model Operational</Badge>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', fontSize: '0.8rem' }}>
          <div style={{ padding: '0.7rem', borderRadius: '10px', backgroundColor: '#22223A' }}>
            <div style={{ color: 'rgba(255,255,255,0.6)' }}>Version</div>
            <div style={{ fontWeight: 700 }}>v0.1.0 (Chronological Split)</div>
          </div>
          <div style={{ padding: '0.7rem', borderRadius: '10px', backgroundColor: '#22223A' }}>
            <div style={{ color: 'rgba(255,255,255,0.6)' }}>Data Freshness</div>
            <div style={{ fontWeight: 700 }}>Synced Today</div>
          </div>
          <div style={{ padding: '0.7rem', borderRadius: '10px', backgroundColor: '#22223A' }}>
            <div style={{ color: 'rgba(255,255,255,0.6)' }}>Held-Out Evaluation</div>
            <div style={{ fontWeight: 700 }}>MAE / RMSE / WAPE Active</div>
          </div>
        </div>
      </Card>

      <Card padding="1.5rem">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1rem' }}>
          <Sparkles size={16} color="#8C7CFF" />
          <h2 className="section-heading">Forecasting &amp; Prediction Settings</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem', marginBottom: '1rem' }}>
          <Select label="Forecast Horizon" value={horizon} onChange={(e) => { setHorizon(e.target.value); onDirty(); }}>
            <option value="7">7 Days</option>
            <option value="14">14 Days</option>
            <option value="30">30 Days</option>
            <option value="60">60 Days</option>
            <option value="90">90 Days</option>
          </Select>
          <Select label="Demand Sensitivity" value={sensitivity} onChange={(e) => { setSensitivity(e.target.value); onDirty(); }}>
            <option value="Conservative">Conservative</option>
            <option value="Balanced">Balanced</option>
            <option value="Aggressive">Aggressive</option>
          </Select>
          <Select label="Update Frequency" value={updateFreq} onChange={(e) => { setUpdateFreq(e.target.value); onDirty(); }}>
            <option value="Hourly">Hourly</option>
            <option value="Daily">Daily</option>
            <option value="Weekly">Weekly</option>
          </Select>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.85rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={showConfidence} onChange={(e) => { setShowConfidence(e.target.checked); onDirty(); }} />
            Display prediction confidence &amp; uncertainty bands
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={showExplanations} onChange={(e) => { setShowExplanations(e.target.checked); onDirty(); }} />
            Show Explainable AI factors &amp; historical data citations
          </label>
        </div>
      </Card>

      <Card padding="1.5rem">
        <div className="metric-label">Governance</div>
        <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '0.85rem' }}>Human-in-the-Loop Controls</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.85rem', marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={requireApproval} onChange={(e) => { setRequireApproval(e.target.checked); onDirty(); }} />
            Require human approval for all critical recommendations &amp; procurement drafts
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
            <input type="checkbox" checked={allowOverride} onChange={(e) => { setAllowOverride(e.target.checked); onDirty(); }} />
            Enable manual quantity override within safety-stock limits
          </label>
        </div>
        <div className="metric-label" style={{ marginBottom: '0.4rem' }}>Recent Approval History</div>
        {approvalHistory.map((h) => (
          <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0', borderBottom: '1px solid var(--color-border)', fontSize: '0.8rem' }}>
            <span><strong>{h.id}</strong> • {h.reviewer} ({h.time})</span>
            <Badge variant={h.decision === 'Approved' ? 'mint' : 'coral'}>{h.decision}</Badge>
          </div>
        ))}
      </Card>
    </div>
  );
}

export function InventoryConfigSection({ onDirty }: SectionProps) {
  const [minStock, setMinStock] = useState(100);
  const [lowThreshold, setLowThreshold] = useState(250);
  const [criticalThreshold, setCriticalThreshold] = useState(80);
  const [expiryWarn, setExpiryWarn] = useState(30);
  const [anomalyAlerts, setAnomalyAlerts] = useState(true);

  return (
    <Card padding="1.5rem">
      <div className="metric-label">Stock, Expiry &amp; Replenishment</div>
      <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>Inventory Configuration</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
        <Input label="Critical Threshold (units)" type="number" value={criticalThreshold} onChange={(e) => { setCriticalThreshold(Number(e.target.value)); onDirty(); }} />
        <Input label="Low Stock Threshold (units)" type="number" value={lowThreshold} onChange={(e) => { setLowThreshold(Number(e.target.value)); onDirty(); }} />
        <Input label="Minimum Safety Stock" type="number" value={minStock} onChange={(e) => { setMinStock(Number(e.target.value)); onDirty(); }} />
        <Input label="Expiry Warning (days)" type="number" value={expiryWarn} onChange={(e) => { setExpiryWarn(Number(e.target.value)); onDirty(); }} />
      </div>

      {/* Visual Threshold Preview */}
      <div style={{ marginBottom: '1.25rem' }}>
        <div className="metric-label" style={{ marginBottom: '0.4rem' }}>Visual Threshold Preview</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 2fr 3fr', height: '14px', borderRadius: '9999px', overflow: 'hidden' }}>
          <div style={{ backgroundColor: '#202034' }} title="Out of Stock (0)" />
          <div style={{ backgroundColor: '#FF806B' }} title={`Critical (1–${criticalThreshold})`} />
          <div style={{ backgroundColor: '#D7F36B' }} title={`Low (${criticalThreshold + 1}–${lowThreshold})`} />
          <div style={{ backgroundColor: '#72F1D3' }} title={`Healthy (>${lowThreshold})`} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '0.3rem' }}>
          <span>Out of Stock (0)</span>
          <span>Critical (≤{criticalThreshold})</span>
          <span>Low (≤{lowThreshold})</span>
          <span>Healthy (&gt;{lowThreshold})</span>
        </div>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
        <input type="checkbox" checked={anomalyAlerts} onChange={(e) => { setAnomalyAlerts(e.target.checked); onDirty(); }} />
        Enable unusual consumption &amp; demand anomaly alerts
      </label>
    </Card>
  );
}

export function TeamPermissionsSection({ onDirty, onToast }: SectionProps) {
  const [users, setUsers] = useState([
    { id: 'USR-1', name: 'Dr. Elena Vance', email: 'elena.vance@synmedix.org', role: 'Super Admin', facility: 'All Facilities', status: 'Active' },
    { id: 'USR-2', name: 'Marcus Chen', email: 'm.chen@metrogeneral.org', role: 'Inventory Manager', facility: 'Metro General Hospital', status: 'Active' },
  ]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Inventory Manager');

  const handleInvite = () => {
    if (!inviteEmail.includes('@')) return;
    setUsers((prev) => [
      ...prev,
      { id: `USR-${prev.length + 1}`, name: inviteEmail.split('@')[0], email: inviteEmail, role: inviteRole, facility: 'Assigned Pending', status: 'Pending' },
    ]);
    setInviteEmail('');
    onDirty();
    onToast?.(`Invitation queued for ${inviteEmail} as ${inviteRole}.`);
  };

  return (
    <Card padding="1.5rem">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '1rem' }}>
        <ShieldCheck size={18} color="#8C7CFF" />
        <h2 className="section-heading">Team &amp; Permissions (Backend RBAC)</h2>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.25rem', alignItems: 'flex-end' }}>
        <div style={{ flex: 1, minWidth: '200px' }}>
          <Input label="Invite Team Member" placeholder="colleague@hospital.org" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
        </div>
        <Select label="Role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value)}>
          <option value="Organization Admin">Organization Admin</option>
          <option value="Inventory Manager">Inventory Manager</option>
          <option value="Healthcare Analyst">Healthcare Analyst</option>
          <option value="Viewer">Viewer</option>
        </Select>
        <Button variant="primary" onClick={handleInvite}>
          <UserPlus size={15} /> Invite
        </Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {users.map((u) => (
          <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)', fontSize: '0.825rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Lock size={13} /> {u.name} ({u.email})
              </div>
              <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.75rem' }}>{u.role} • {u.facility}</div>
            </div>
            <Badge variant={u.status === 'Active' ? 'mint' : 'iris'}>{u.status}</Badge>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function SecurityPrivacySection({ onToast }: SectionProps) {
  return (
    <Card padding="1.5rem">
      <div className="metric-label">Authentication, Sessions &amp; Privacy</div>
      <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>Security &amp; Privacy</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem', marginBottom: '1rem', fontSize: '0.825rem' }}>
        <div style={{ padding: '0.8rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
          <div className="metric-label">Active Session</div>
          <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>Windows • Chrome Browser</div>
          <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.75rem' }}>Last active: Just now</div>
        </div>
        <div style={{ padding: '0.8rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
          <div className="metric-label">Two-Factor Auth</div>
          <div style={{ marginTop: '0.3rem' }}><Badge variant="neutral">Pending Supabase Auth</Badge></div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
        <Button size="sm" variant="secondary" onClick={() => onToast?.('Data export request queued.')}>Request Data Export</Button>
        <Button size="sm" variant="danger" onClick={() => onToast?.('Account deletion requires System Admin confirmation.')}>Request Account Deletion</Button>
      </div>
    </Card>
  );
}

export function IntegrationsSection({ onToast }: SectionProps) {
  const [backendStatus, setBackendStatus] = useState<'Untested' | 'Online' | 'Offline'>('Untested');
  const [geminiInfo, setGeminiInfo] = useState<{
    provider: string;
    model: string;
    status: string;
    last_tested: string | null;
  }>({
    provider: 'Google Gemini',
    model: 'gemini-3.5-flash-lite',
    status: 'Untested',
    last_tested: null,
  });

  const testBackend = async () => {
    try {
      await apiService.getHealth();
      setBackendStatus('Online');
      const gRes = await apiService.get<typeof geminiInfo>('/v1/intelligence/gemini/health');
      setGeminiInfo(gRes);
      onToast?.(`Backend Online • Gemini Status: ${gRes.status}`);
    } catch {
      setBackendStatus('Offline');
      onToast?.('Backend API unreachable at configured VITE_API_BASE_URL.');
    }
  };

  return (
    <Card padding="1.5rem">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <div className="metric-label">System Health &amp; Connections</div>
          <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>Integrations</h2>
        </div>
        <Button size="sm" variant="secondary" onClick={testBackend}>
          <RefreshCw size={14} /> Test Connections
        </Button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}><Activity size={15} /> FastAPI Backend</span>
          <Badge variant={backendStatus === 'Online' ? 'mint' : backendStatus === 'Offline' ? 'coral' : 'neutral'}>{backendStatus}</Badge>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
              <Sparkles size={15} color="#8C7CFF" /> Provider: {geminiInfo.provider}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
              Model: {geminiInfo.model} • Last tested: {geminiInfo.last_tested ?? 'Never'}
            </div>
          </div>
          <Badge variant={geminiInfo.status === 'Connected' ? 'mint' : geminiInfo.status === 'Untested' ? 'neutral' : 'coral'}>
            {geminiInfo.status}
          </Badge>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}><CheckCircle2 size={15} /> Supabase PostgreSQL &amp; Auth</span>
          <Badge variant="neutral">Env Placeholder (Keys Masked)</Badge>
        </div>
      </div>
    </Card>
  );
}

export function AuditLogsSection() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedEvent, setSelectedEvent] = useState<{
    id: string;
    time: string;
    actor: string;
    action: string;
    resource: string;
    prev: string;
    next: string;
    category: string;
    status: string;
  } | null>(null);

  const logs = [
    { id: 'AUD-1001', time: '2026-12-09 16:40', actor: 'Dr. Elena Vance', action: 'Updated risk thresholds', resource: 'Settings / Risk Thresholds', prev: 'Critical: 4d', next: 'Critical: 5d', category: 'Configuration', status: 'Recorded' },
    { id: 'AUD-1002', time: '2026-12-09 14:10', actor: 'System', action: 'Generated simulated transfer proposal', resource: 'Transfer #TRF-2091', prev: 'None', next: 'Pending approval', category: 'AI Decision', status: 'Recorded' },
    { id: 'AUD-1003', time: '2026-12-09 11:30', actor: 'Metro General Admin', action: 'Approved AI redistribution', resource: 'Transfer #TRF-2088', prev: 'Pending approval', next: 'Approved', category: 'AI Decision', status: 'Recorded' },
  ];

  const filtered = logs.filter((l) => {
    const q = search.trim().toLowerCase();
    const matchQ = !q || l.id.toLowerCase().includes(q) || l.actor.toLowerCase().includes(q) || l.action.toLowerCase().includes(q);
    const matchCat = categoryFilter === 'All' || l.category === categoryFilter;
    return matchQ && matchCat;
  });

  const exportCsv = () => {
    const headers = ['Event ID', 'Timestamp', 'User', 'Action', 'Resource', 'Previous', 'Updated', 'Category', 'Status'];
    const rows = filtered.map((l) => [l.id, l.time, `"${l.actor}"`, `"${l.action}"`, `"${l.resource}"`, `"${l.prev}"`, `"${l.next}"`, l.category, l.status]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'synmedix-audit-logs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card padding="1.5rem">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <div className="metric-label">Append-Only Compliance Trail</div>
          <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>Audit Logs &amp; AI Decision History</h2>
        </div>
        <Button size="sm" variant="secondary" onClick={exportCsv}>
          <Download size={14} /> Export CSV
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
        <Input placeholder="Search event ID, user, or action..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="All">All Categories</option>
          <option value="AI Decision">AI Decision</option>
          <option value="Configuration">Configuration</option>
        </Select>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.825rem' }}>
        {filtered.map((l) => (
          <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.65rem 0.85rem', borderRadius: '8px', border: '1px solid var(--color-border)', gap: '0.5rem' }}>
            <div>
              <strong>{l.id}</strong> • {l.time} • {l.actor} — {l.action}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Badge variant="iris">{l.category}</Badge>
              <Button size="sm" variant="ghost" onClick={() => setSelectedEvent(l)} aria-label="View event details">
                <Eye size={14} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal isOpen={Boolean(selectedEvent)} title={selectedEvent ? `Audit Event ${selectedEvent.id}` : ''} onClose={() => setSelectedEvent(null)}>
        {selectedEvent && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.85rem' }}>
            <div><strong>User Identity:</strong> {selectedEvent.actor}</div>
            <div><strong>Action:</strong> {selectedEvent.action}</div>
            <div><strong>Affected Resource:</strong> {selectedEvent.resource}</div>
            <div><strong>Previous Value:</strong> {selectedEvent.prev}</div>
            <div><strong>Updated Value:</strong> {selectedEvent.next}</div>
            <div><strong>Timestamp:</strong> {selectedEvent.time}</div>
            <div><strong>Category:</strong> {selectedEvent.category} • <strong>Status:</strong> {selectedEvent.status}</div>
          </div>
        )}
      </Modal>
    </Card>
  );
}

export function AppearanceSection({ onDirty }: SectionProps) {
  const [theme, setTheme] = useState(() => localStorage.getItem('synmedix_theme') || 'Light');
  const [density, setDensity] = useState(() => localStorage.getItem('synmedix_density') || 'Comfortable');
  const [reducedMotion, setReducedMotion] = useState(() => localStorage.getItem('synmedix_reduced_motion') === 'true');
  const [language, setLanguage] = useState('English (US)');
  const [timezone, setTimezone] = useState('America/New_York');
  const [dateFormat, setDateFormat] = useState('YYYY-MM-DD');
  const [landingPage, setLandingPage] = useState('/dashboard');

  const updatePref = (key: string, val: string) => {
    localStorage.setItem(key, val);
    onDirty();
  };

  return (
    <Card padding="1.5rem">
      <div className="metric-label">Personalization</div>
      <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>Appearance &amp; Preferences</h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem', marginBottom: '1.25rem' }}>
        <Select label="Theme Mode" value={theme} onChange={(e) => { setTheme(e.target.value); updatePref('synmedix_theme', e.target.value); }}>
          <option value="Light">Light Mode</option>
          <option value="Dark">Dark Mode</option>
          <option value="System">System Default</option>
        </Select>
        <Select label="Dashboard Density" value={density} onChange={(e) => { setDensity(e.target.value); updatePref('synmedix_density', e.target.value); }}>
          <option value="Comfortable">Comfortable</option>
          <option value="Compact">Compact</option>
        </Select>
        <Select label="Language" value={language} onChange={(e) => { setLanguage(e.target.value); onDirty(); }}>
          <option value="English (US)">English (US)</option>
          <option value="English (UK)">English (UK)</option>
        </Select>
        <Select label="Timezone" value={timezone} onChange={(e) => { setTimezone(e.target.value); onDirty(); }}>
          <option value="America/New_York">America/New_York (EST)</option>
          <option value="UTC">UTC</option>
        </Select>
        <Select label="Date Format" value={dateFormat} onChange={(e) => { setDateFormat(e.target.value); onDirty(); }}>
          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
        </Select>
        <Select label="Default Landing Page" value={landingPage} onChange={(e) => { setLandingPage(e.target.value); onDirty(); }}>
          <option value="/dashboard">Command Center</option>
          <option value="/intelligence">AI Decision Centre</option>
          <option value="/inventory">Medicine Inventory</option>
        </Select>
      </div>

      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', marginBottom: '1.25rem', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={reducedMotion}
          onChange={(e) => {
            setReducedMotion(e.target.checked);
            updatePref('synmedix_reduced_motion', String(e.target.checked));
          }}
        />
        Prefer reduced motion animations
      </label>

      <div
        style={{
          padding: '1rem',
          borderRadius: '12px',
          backgroundColor: theme === 'Dark' ? '#17172B' : '#F7F7F2',
          color: theme === 'Dark' ? '#FFFFFF' : '#202034',
          border: '1px solid var(--color-border)',
          fontSize: '0.825rem',
        }}
      >
        <strong>Live Theme Preview ({theme} • {density})</strong>
        <div style={{ marginTop: '0.25rem', opacity: 0.75 }}>
          SYNMEDIX — Predict. Connect. Prevent.
        </div>
      </div>
    </Card>
  );
}
