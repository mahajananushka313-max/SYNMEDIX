import { useState } from 'react';
import { Badge, Card, Input, Select } from '../ui';

interface SmartNotificationsSectionProps {
  onDirty: () => void;
}

const CATEGORIES = [
  {
    name: 'Medicine Inventory',
    rules: ['Low stock alerts', 'Critical stock alerts', 'Out-of-stock notifications', 'Near-expiry medicine alerts', 'Expired medicine alerts'],
  },
  {
    name: 'AI Predictions',
    rules: ['Predicted medicine shortages', 'High-risk inventory forecasts', 'Sudden demand increases', 'Unusual consumption patterns', 'AI forecast changes'],
  },
  {
    name: 'Supply Chain',
    rules: ['Delayed replenishment', 'Supplier disruptions', 'Pending purchase orders', 'Delivery delays'],
  },
  {
    name: 'System Notifications',
    rules: ['Failed synchronization', 'API failures', 'Database connectivity issues', 'Security alerts'],
  },
];

export function SmartNotificationsSection({ onDirty }: SmartNotificationsSectionProps) {
  const [enabledRules, setEnabledRules] = useState<Record<string, boolean>>({
    'Critical stock alerts': true,
    'Predicted medicine shortages': true,
    'Near-expiry medicine alerts': true,
    'Security alerts': true,
  });
  const [frequency, setFrequency] = useState('Immediate');
  const [quietStart, setQuietStart] = useState('22:00');
  const [quietEnd, setQuietEnd] = useState('06:00');
  const [recipients, setRecipients] = useState('ops-alerts@synmedix.org');

  const toggleRule = (rule: string) => {
    setEnabledRules((prev) => ({ ...prev, [rule]: !prev[rule] }));
    onDirty();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Card padding="1.5rem">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
          <div>
            <div className="metric-label">Routing &amp; Escalation</div>
            <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>Delivery Channels &amp; Quiet Hours</h2>
          </div>
          <Badge variant="neutral">External email/push delivery requires SMTP/Push provider</Badge>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.85rem' }}>
          <Select label="Notification Frequency" value={frequency} onChange={(e) => { setFrequency(e.target.value); onDirty(); }}>
            <option value="Immediate">Immediate</option>
            <option value="Hourly Digest">Hourly Digest</option>
            <option value="Daily Summary">Daily Summary</option>
          </Select>
          <Input label="Quiet Hours Start" type="time" value={quietStart} onChange={(e) => { setQuietStart(e.target.value); onDirty(); }} />
          <Input label="Quiet Hours End" type="time" value={quietEnd} onChange={(e) => { setQuietEnd(e.target.value); onDirty(); }} />
          <Input label="Escalation Recipients" value={recipients} onChange={(e) => { setRecipients(e.target.value); onDirty(); }} />
        </div>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
        {CATEGORIES.map((cat) => (
          <Card key={cat.name} padding="1.25rem">
            <h3 className="section-heading" style={{ marginBottom: '0.75rem' }}>{cat.name}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.825rem' }}>
              {cat.rules.map((rule) => (
                <label key={rule} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}>
                  <span>{rule}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(enabledRules[rule])}
                    onChange={() => toggleRule(rule)}
                  />
                </label>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
