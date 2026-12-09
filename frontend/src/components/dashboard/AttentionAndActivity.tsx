import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Package,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { LIVE_ACTIVITY, PRIORITY_ACTIONS } from '../../data/commandCenterData';
import { Badge, Button, Card } from '../ui';

const ACTIVITY_ICONS = {
  inventory: Package,
  prediction: Sparkles,
  proposal: ArrowRight,
  approval: CheckCircle2,
  procurement: ShoppingCart,
  expiry: Clock,
};

export function AttentionAndActivity() {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
      {/* Attention Required */}
      <Card padding="1.35rem">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <div className="metric-label">Priority Action Center</div>
            <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>
              Attention Required
            </h2>
          </div>
          <Badge variant="coral">{PRIORITY_ACTIONS.length} Actions</Badge>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {PRIORITY_ACTIONS.map((item) => (
            <div
              key={item.id}
              style={{
                padding: '0.95rem',
                borderRadius: 'var(--radius-control)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-bg-main)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, fontSize: '0.875rem' }}>
                  <AlertTriangle
                    size={15}
                    color={item.severity === 'Critical' ? '#FF806B' : item.severity === 'Warning' ? '#D7F36B' : '#8C7CFF'}
                  />
                  {item.title}
                </span>
                <Badge variant={item.severity === 'Critical' ? 'coral' : item.severity === 'Warning' ? 'lime' : 'iris'}>
                  {item.severity}
                </Badge>
              </div>

              <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-primary)' }}>
                <strong>{item.medicine}</strong> • {item.facility}
              </div>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                {item.metricLabel}
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>{item.recommendation}</div>

              <div style={{ marginTop: '0.25rem' }}>
                <Button size="sm" variant="primary" onClick={() => navigate(item.route)}>
                  View Recommendation <ArrowRight size={14} />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Live Network Activity */}
      <Card padding="1.35rem">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div>
            <div className="metric-label">Real-Time Stream</div>
            <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>
              Live Network Activity
            </h2>
          </div>
          <Badge variant="mint">Synced</Badge>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {LIVE_ACTIVITY.map((ev) => {
            const Icon = ACTIVITY_ICONS[ev.type];
            return (
              <div
                key={ev.id}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '0.75rem',
                  paddingBottom: '0.75rem',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '10px',
                    backgroundColor: 'var(--color-bg-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Icon size={15} color="var(--color-midnight-ink)" />
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600 }}>{ev.facility}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--color-text-secondary)' }}>{ev.timestamp}</span>
                  </div>
                  <p style={{ margin: '0.2rem 0 0.35rem', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                    {ev.description}
                  </p>
                  <Badge
                    variant={
                      ev.status === 'Alert'
                        ? 'coral'
                        : ev.status === 'AI'
                        ? 'iris'
                        : ev.status === 'Completed'
                        ? 'mint'
                        : 'neutral'
                    }
                  >
                    {ev.status}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
