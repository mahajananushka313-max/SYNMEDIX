import { useState } from 'react';
import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from 'recharts';
import { FACILITIES } from '../../data/commandCenterData';
import { Badge, Card } from '../ui';

export function NetworkHealthCard() {
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Healthy' | 'Attention' | 'Critical'>('All');

  const healthyCount = FACILITIES.filter((f) => f.status === 'Healthy').length;
  const attentionCount = FACILITIES.filter((f) => f.status === 'Attention').length;
  const criticalCount = FACILITIES.filter((f) => f.status === 'Critical').length;

  const avgReadiness = Math.round(
    FACILITIES.reduce((acc, f) => acc + f.readinessScore, 0) / FACILITIES.length
  );

  const chartData = [{ name: 'Readiness', value: avgReadiness, fill: '#72F1D3' }];

  return (
    <Card surface="dark" padding="1.35rem">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div>
          <div className="metric-label" style={{ color: 'rgba(255,255,255,0.6)' }}>
            Network Health Overview
          </div>
          <h2 className="section-heading" style={{ color: '#FFFFFF', marginTop: '0.2rem' }}>
            Network Readiness Score
          </h2>
        </div>
        <Badge variant="mint">Live</Badge>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '1rem', alignItems: 'center' }}>
        <div style={{ width: '160px', height: '160px', position: 'relative' }}>
          <ResponsiveContainer width="100%" height="100%">
            <RadialBarChart
              cx="50%"
              cy="50%"
              innerRadius="72%"
              outerRadius="100%"
              barSize={14}
              data={chartData}
              startAngle={90}
              endAngle={-270}
            >
              <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
              <RadialBar background={{ fill: '#22223A' }} dataKey="value" cornerRadius={10} />
            </RadialBarChart>
          </ResponsiveContainer>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span className="font-display tabular-nums" style={{ fontSize: '1.75rem', fontWeight: 800, color: '#FFFFFF' }}>
              {avgReadiness}%
            </span>
            <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)' }}>Readiness</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {[
            { label: 'Healthy Facilities', count: healthyCount, color: '#72F1D3', key: 'Healthy' as const },
            { label: 'Requiring Attention', count: attentionCount, color: '#D7F36B', key: 'Attention' as const },
            { label: 'Critical-Risk Facilities', count: criticalCount, color: '#FF806B', key: 'Critical' as const },
          ].map((row) => (
            <button
              key={row.key}
              onClick={() => setSelectedStatus((prev) => (prev === row.key ? 'All' : row.key))}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.5rem 0.75rem',
                borderRadius: '10px',
                border: selectedStatus === row.key ? `1px solid ${row.color}` : '1px solid #2D2D4A',
                backgroundColor: '#22223A',
                color: '#FFFFFF',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: row.color }} />
                {row.label}
              </span>
              <span className="tabular-nums" style={{ fontWeight: 700, color: row.color }}>
                {row.count}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
