import { useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEMAND_SERIES_BY_MEDICINE, MEDICINES } from '../../data/commandCenterData';
import { Card, Select } from '../ui';

export function DemandForecastChart() {
  const [selectedMedicine, setSelectedMedicine] = useState(MEDICINES[0]);
  const [showHistorical, setShowHistorical] = useState(true);
  const [showPredicted, setShowPredicted] = useState(true);

  const data = DEMAND_SERIES_BY_MEDICINE[selectedMedicine] ?? [];

  return (
    <Card padding="1.35rem">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1rem',
        }}
      >
        <div>
          <div className="metric-label">Medicine Demand Overview</div>
          <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>
            Historical vs. AI-Predicted Consumption
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Select
            aria-label="Select medicine"
            value={selectedMedicine}
            onChange={(e) => setSelectedMedicine(e.target.value)}
          >
            {MEDICINES.map((med) => (
              <option key={med} value={med}>
                {med}
              </option>
            ))}
          </Select>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showHistorical}
              onChange={(e) => setShowHistorical(e.target.checked)}
            />
            Historical
          </label>

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showPredicted}
              onChange={(e) => setShowPredicted(e.target.checked)}
            />
            Predicted
          </label>
        </div>
      </div>

      <div style={{ width: '100%', height: '270px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E9E8EE" />
            <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#74758B' }} />
            <YAxis tick={{ fontSize: 12, fill: '#74758B' }} />
            <RechartsTooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E9E8EE',
                boxShadow: '0 8px 24px rgba(23, 23, 43, 0.08)',
              }}
            />
            <Legend />
            {showHistorical && (
              <Line
                type="monotone"
                dataKey="historical"
                name="Historical Units"
                stroke="#17172B"
                strokeWidth={2.5}
                dot={{ r: 3 }}
                connectNulls={false}
              />
            )}
            {showPredicted && (
              <Line
                type="monotone"
                dataKey="predicted"
                name="AI Predicted Units"
                stroke="#8C7CFF"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                dot={{ r: 3 }}
                connectNulls={false}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
