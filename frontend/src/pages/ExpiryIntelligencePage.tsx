import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';
import { Badge, Button, Card, Input } from '../components/ui';
import { expiryService, type ExpiryCategory } from '../services/expiryService';

const CATEGORIES: ('All' | ExpiryCategory)[] = [
  'All',
  'Expired',
  '0–7 Days',
  '8–15 Days',
  '16–30 Days',
  '31–60 Days',
  'Safe (>60 Days)',
];

export function ExpiryIntelligencePage() {
  const [minShelfLife, setMinShelfLife] = useState(14);
  const [categoryFilter, setCategoryFilter] = useState<'All' | ExpiryCategory>('All');
  const navigate = useNavigate();

  const analyzed = useMemo(() => expiryService.analyze(minShelfLife), [minShelfLife]);

  const atRisk = analyzed.filter((b) => b.category !== 'Safe (>60 Days)');
  const totalAtRiskQty = atRisk.reduce((s, b) => s + b.quantity, 0);
  const totalValueAtRisk = atRisk.reduce((s, b) => s + (b.valueAtRiskUsd ?? 0), 0);

  const chartData = CATEGORIES.filter((c) => c !== 'All').map((cat) => ({
    category: cat,
    batches: analyzed.filter((b) => b.category === cat).length,
  }));

  const filtered = categoryFilter === 'All' ? analyzed : analyzed.filter((b) => b.category === categoryFilter);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Expiry Intelligence</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Waste prevention, shelf-life safety gating, and redistribution eligibility.
          </p>
        </div>
        <div style={{ width: '240px' }}>
          <Input
            label="Min Destination Shelf Life (days)"
            type="number"
            min={1}
            value={minShelfLife}
            onChange={(e) => setMinShelfLife(Number(e.target.value) || 1)}
          />
        </div>
      </div>

      {/* KPI Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <Card padding="1.15rem">
          <div className="metric-label">Batches at Risk (≤60d)</div>
          <div className="tabular-nums font-display" style={{ fontSize: '1.65rem', fontWeight: 700, marginTop: '0.25rem' }}>
            {atRisk.length}
          </div>
        </Card>
        <Card padding="1.15rem">
          <div className="metric-label">Quantity Approaching Expiry</div>
          <div className="tabular-nums font-display" style={{ fontSize: '1.65rem', fontWeight: 700, marginTop: '0.25rem' }}>
            {totalAtRiskQty.toLocaleString()} units
          </div>
        </Card>
        <Card padding="1.15rem">
          <div className="metric-label">Est. Value at Risk</div>
          <div className="tabular-nums font-display" style={{ fontSize: '1.65rem', fontWeight: 700, marginTop: '0.25rem' }}>
            \${totalValueAtRisk.toLocaleString()}
          </div>
        </Card>
      </div>

      {/* Expiry Distribution Chart */}
      <Card padding="1.35rem">
        <div className="metric-label">Expiry Distribution</div>
        <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>
          Batches by Shelf-Life Window
        </h2>
        <div style={{ width: '100%', height: '220px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9E8EE" />
              <XAxis dataKey="category" tick={{ fontSize: 11, fill: '#74758B' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#74758B' }} />
              <RechartsTooltip />
              <Bar dataKey="batches" name="Batches" fill="#D7F36B" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Interactive Timeline Filter */}
      <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
        {CATEGORIES.map((cat) => (
          <Button
            key={cat}
            size="sm"
            variant={categoryFilter === cat ? 'primary' : 'secondary'}
            onClick={() => setCategoryFilter(cat)}
          >
            {cat}
          </Button>
        ))}
      </div>

      {/* Batch Table */}
      <Card padding="0">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'var(--color-bg-muted)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Medicine &amp; Batch</th>
                <th style={{ padding: '0.85rem 1rem' }}>Facility</th>
                <th style={{ padding: '0.85rem 1rem' }}>Qty</th>
                <th style={{ padding: '0.85rem 1rem' }}>Expiry / Days</th>
                <th style={{ padding: '0.85rem 1rem' }}>Storage</th>
                <th style={{ padding: '0.85rem 1rem' }}>Safety &amp; Eligibility</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.batchId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 600 }}>{b.medicineName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{b.batchId}</div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>{b.facilityName}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{b.quantity}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">
                    {b.expiryDate} ({b.daysRemaining}d)
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>{b.storageReq}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge variant={b.safetyEligible ? 'mint' : 'coral'}>
                      {b.safetyEligible ? 'Eligible' : 'Blocked'}
                    </Badge>
                    <div style={{ fontSize: '0.72rem', color: 'var(--color-text-secondary)', marginTop: '0.2rem' }}>
                      {b.safetyNote}
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    {b.safetyEligible ? (
                      <Button size="sm" variant="ai" onClick={() => navigate('/redistribution')}>
                        Redistribute <ArrowRight size={14} />
                      </Button>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.75rem', color: '#B8321F' }}>
                        <ShieldAlert size={14} /> Safety Hold
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
