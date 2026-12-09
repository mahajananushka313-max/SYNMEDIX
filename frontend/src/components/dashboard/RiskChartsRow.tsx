import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EXPIRY_RISK_BUCKETS, SHORTAGE_RISK_DISTRIBUTION } from '../../data/commandCenterData';
import { Card } from '../ui';

export function RiskChartsRow() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
      <Card padding="1.35rem">
        <div className="metric-label">Shortage Risk Distribution</div>
        <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>
          Tracked SKUs by Risk Tier
        </h2>

        <div style={{ width: '100%', height: '230px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={SHORTAGE_RISK_DISTRIBUTION} layout="vertical" margin={{ left: 10, right: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9E8EE" />
              <XAxis type="number" tick={{ fontSize: 12, fill: '#74758B' }} />
              <YAxis dataKey="level" type="category" tick={{ fontSize: 12, fill: '#202034', fontWeight: 600 }} width={80} />
              <RechartsTooltip />
              <Bar dataKey="count" name="Medicines" radius={[0, 8, 8, 0]}>
                {SHORTAGE_RISK_DISTRIBUTION.map((entry) => (
                  <Cell key={entry.level} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card padding="1.35rem">
        <div className="metric-label">Expiry Risk Overview</div>
        <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>
          Non-Overlapping Expiry Windows
        </h2>

        <div style={{ width: '100%', height: '230px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={EXPIRY_RISK_BUCKETS} margin={{ left: 0, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9E8EE" />
              <XAxis dataKey="window" tick={{ fontSize: 12, fill: '#74758B' }} />
              <YAxis tick={{ fontSize: 12, fill: '#74758B' }} />
              <RechartsTooltip />
              <Bar dataKey="batches" name="At-Risk Batches" fill="#D7F36B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
