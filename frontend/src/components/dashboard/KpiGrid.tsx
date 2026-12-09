import { Info } from 'lucide-react';
import { Line, LineChart, ResponsiveContainer } from 'recharts';
import { Badge, Card, MetricCounter, Tooltip } from '../ui';

interface KpiItem {
  label: string;
  value: number;
  suffix?: string;
  delta: string;
  badgeVariant: 'mint' | 'iris' | 'lime' | 'coral' | 'neutral';
  tooltip: string;
  sparkline: { v: number }[];
  stroke: string;
}

const KPI_ITEMS: KpiItem[] = [
  {
    label: 'Connected Facilities',
    value: 18,
    delta: '+2 this quarter',
    badgeVariant: 'mint',
    tooltip: 'Active hospitals, clinics, and regional hubs connected to SYNMEDIX.',
    sparkline: [{ v: 14 }, { v: 15 }, { v: 15 }, { v: 16 }, { v: 17 }, { v: 18 }],
    stroke: '#72F1D3',
  },
  {
    label: 'Medicines Tracked',
    value: 142,
    delta: '+6% vs last month',
    badgeVariant: 'iris',
    tooltip: 'Essential and critical-care SKUs monitored across all facilities.',
    sparkline: [{ v: 128 }, { v: 131 }, { v: 134 }, { v: 138 }, { v: 140 }, { v: 142 }],
    stroke: '#8C7CFF',
  },
  {
    label: 'Predicted Shortages',
    value: 6,
    delta: '-2 vs last week',
    badgeVariant: 'coral',
    tooltip: 'Facilities projected to hit critical stockout within 7 days.',
    sparkline: [{ v: 9 }, { v: 8 }, { v: 8 }, { v: 7 }, { v: 6 }, { v: 6 }],
    stroke: '#FF806B',
  },
  {
    label: 'At Expiry Risk',
    value: 13,
    delta: '0–15 day window',
    badgeVariant: 'lime',
    tooltip: 'Batches expiring within 15 days requiring redistribution or priority use.',
    sparkline: [{ v: 18 }, { v: 16 }, { v: 15 }, { v: 14 }, { v: 13 }, { v: 13 }],
    stroke: '#D7F36B',
  },
  {
    label: 'Pending Redistributions',
    value: 9,
    delta: '4 awaiting sign-off',
    badgeVariant: 'iris',
    tooltip: 'AI-matched surplus-to-shortage transfer proposals.',
    sparkline: [{ v: 5 }, { v: 6 }, { v: 7 }, { v: 8 }, { v: 9 }, { v: 9 }],
    stroke: '#8C7CFF',
  },
  {
    label: 'Stockout Risks Prevented',
    value: 34,
    delta: '+18% this month',
    badgeVariant: 'mint',
    tooltip: 'Shortages averted via proactive redistribution and early procurement.',
    sparkline: [{ v: 22 }, { v: 25 }, { v: 28 }, { v: 30 }, { v: 32 }, { v: 34 }],
    stroke: '#72F1D3',
  },
];

export function KpiGrid() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
      }}
    >
      {KPI_ITEMS.map((item) => (
        <Card key={item.label} interactive padding="1.15rem">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
            <span className="metric-label">{item.label}</span>
            <Tooltip content={item.tooltip}>
              <Info size={14} color="var(--color-text-secondary)" style={{ cursor: 'help' }} />
            </Tooltip>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: '0.5rem' }}>
            <div>
              <div style={{ fontSize: '1.85rem', lineHeight: 1.1, color: 'var(--color-text-primary)' }}>
                <MetricCounter value={item.value} suffix={item.suffix} />
              </div>
              <div style={{ marginTop: '0.45rem' }}>
                <Badge variant={item.badgeVariant}>{item.delta}</Badge>
              </div>
            </div>

            <div style={{ width: '76px', height: '38px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={item.sparkline}>
                  <Line type="monotone" dataKey="v" stroke={item.stroke} strokeWidth={2.2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
