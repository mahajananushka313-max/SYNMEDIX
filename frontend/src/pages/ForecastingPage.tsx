import { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Sliders } from 'lucide-react';
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AiIndicator, Badge, Button, Card, Input, Select, Skeleton } from '../components/ui';
import { forecastService, type ForecastResult } from '../services/forecastService';

const MEDICINES = [
  { id: 'MED-001', name: 'Amoxicillin 500mg' },
  { id: 'MED-002', name: 'Insulin Glargine 100U/mL' },
  { id: 'MED-003', name: 'Ceftriaxone 1g Vial' },
  { id: 'MED-004', name: 'Saline 0.9% IV Bag' },
];

const FACILITIES = [
  { id: 'FAC-102', name: 'City General Hospital' },
  { id: 'FAC-101', name: 'Metro General Hospital' },
  { id: 'FAC-104', name: 'St. Jude Community Clinic' },
  { id: 'FAC-103', name: 'Central Medical Warehouse' },
];

export function ForecastingPage() {
  const [medicineId, setMedicineId] = useState('MED-001');
  const [facilityId, setFacilityId] = useState('FAC-102');
  const [horizonDays, setHorizonDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [forecast, setForecast] = useState<ForecastResult | null>(null);

  // What-If Simulator state (distinct from actual recorded inventory)
  const [demandGrowthPct, setDemandGrowthPct] = useState(0);
  const [simStock, setSimStock] = useState(180);
  const [incomingSupply, setIncomingSupply] = useState(0);
  const [leadTimeDays, setLeadTimeDays] = useState(5);

  useEffect(() => {
    let active = true;
    setLoading(true);
    forecastService.getForecast(medicineId, facilityId, horizonDays, 180).then((res) => {
      if (active) {
        setForecast(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [medicineId, facilityId, horizonDays]);

  const simulation = useMemo(() => {
    if (!forecast) return null;
    const multiplier = 1 + demandGrowthPct / 100;
    const simDaily = Math.round(forecast.predicted_daily * multiplier * 10) / 10;
    let runningStock = simStock;
    let stockoutDay: number | null = null;

    for (let day = 1; day <= horizonDays; day++) {
      if (day === leadTimeDays && incomingSupply > 0) {
        runningStock += incomingSupply;
      }
      runningStock -= simDaily;
      if (runningStock <= 0 && stockoutDay === null) {
        stockoutDay = day;
      }
    }

    return {
      simDaily,
      projectedEndStock: Math.max(0, Math.round(runningStock)),
      stockoutDay,
    };
  }, [forecast, demandGrowthPct, simStock, incomingSupply, leadTimeDays, horizonDays]);

  const resetSimulator = () => {
    setDemandGrowthPct(0);
    setSimStock(180);
    setIncomingSupply(0);
    setLeadTimeDays(5);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <AiIndicator label="Scikit-learn Random Forest + Chronological Split" />
          </div>
          <h1 className="page-title">AI Demand Forecasting</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Predictive consumption modeling, held-out error evaluation, and interactive scenario simulation.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Select aria-label="Medicine" value={medicineId} onChange={(e) => setMedicineId(e.target.value)}>
            {MEDICINES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </Select>
          <Select aria-label="Facility" value={facilityId} onChange={(e) => setFacilityId(e.target.value)}>
            {FACILITIES.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </Select>
          <Select aria-label="Horizon" value={String(horizonDays)} onChange={(e) => setHorizonDays(Number(e.target.value))}>
            <option value="14">14-Day Horizon</option>
            <option value="30">30-Day Horizon</option>
            <option value="60">60-Day Horizon</option>
          </Select>
        </div>
      </div>

      {loading || !forecast ? (
        <Skeleton height="320px" />
      ) : (
        <>
          {/* Forecast Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '1rem' }}>
            <Card padding="1.1rem">
              <div className="metric-label">Predicted Daily</div>
              <div className="tabular-nums font-display" style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '0.25rem' }}>
                {forecast.predicted_daily} units
              </div>
            </Card>
            <Card padding="1.1rem">
              <div className="metric-label">Predicted Weekly</div>
              <div className="tabular-nums font-display" style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '0.25rem' }}>
                {forecast.predicted_weekly} units
              </div>
            </Card>
            <Card padding="1.1rem">
              <div className="metric-label">Predicted Monthly</div>
              <div className="tabular-nums font-display" style={{ fontSize: '1.6rem', fontWeight: 700, marginTop: '0.25rem' }}>
                {forecast.predicted_monthly} units
              </div>
            </Card>
            <Card padding="1.1rem">
              <div className="metric-label">Potential Shortage Date</div>
              <div style={{ marginTop: '0.35rem' }}>
                <Badge variant={forecast.potential_shortage_date ? 'coral' : 'mint'}>
                  {forecast.potential_shortage_date ?? 'No Shortage in Horizon'}
                </Badge>
              </div>
            </Card>
          </div>

          {/* Forecast Chart with Confidence Band */}
          <Card padding="1.35rem">
            <div className="metric-label">Predicted Demand &amp; 88%–112% Uncertainty Band</div>
            <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>
              {horizonDays}-Day Consumption Projection
            </h2>
            <div style={{ width: '100%', height: '290px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={forecast.forecast_points}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E8EE" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#74758B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#74758B' }} />
                  <RechartsTooltip />
                  <Area type="monotone" dataKey="upper_bound" stroke="none" fill="rgba(140, 124, 255, 0.16)" name="Upper Bound" />
                  <Area type="monotone" dataKey="lower_bound" stroke="none" fill="#FFFFFF" name="Lower Bound" />
                  <Line type="monotone" dataKey="predicted" stroke="#8C7CFF" strokeWidth={2.5} dot={false} name="Predicted Demand" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Model Performance & What-If Simulator */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
            <Card padding="1.35rem">
              <div className="metric-label">Held-Out Test Evaluation (18-Day Split)</div>
              <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>
                Model Performance Comparison
              </h2>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left' }}>
                    <th style={{ padding: '0.5rem 0' }}>Model</th>
                    <th style={{ padding: '0.5rem 0' }}>MAE</th>
                    <th style={{ padding: '0.5rem 0' }}>RMSE</th>
                    <th style={{ padding: '0.5rem 0' }}>WAPE</th>
                  </tr>
                </thead>
                <tbody>
                  {forecast.model_metrics.map((m) => (
                    <tr key={m.model} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      <td style={{ padding: '0.55rem 0', fontWeight: 600 }}>{m.model}</td>
                      <td className="tabular-nums">{m.mae}</td>
                      <td className="tabular-nums">{m.rmse}</td>
                      <td className="tabular-nums">{m.wape}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ marginTop: '0.85rem', marginBottom: 0, fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                Features: day-of-week seasonality, 7-day rolling consumption, and chronological trend index.
              </p>
            </Card>

            <Card padding="1.35rem" style={{ border: '1px solid rgba(140, 124, 255, 0.35)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Sliders size={16} color="#8C7CFF" />
                  <h2 className="section-heading">What-If Scenario Simulator</h2>
                </div>
                <Badge variant="iris">Simulation Only</Badge>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <Input
                  label="Demand Growth (%)"
                  type="number"
                  value={demandGrowthPct}
                  onChange={(e) => setDemandGrowthPct(Number(e.target.value))}
                />
                <Input
                  label="Simulated Stock (units)"
                  type="number"
                  value={simStock}
                  onChange={(e) => setSimStock(Number(e.target.value))}
                />
                <Input
                  label="Incoming Supply (units)"
                  type="number"
                  value={incomingSupply}
                  onChange={(e) => setIncomingSupply(Number(e.target.value))}
                />
                <Input
                  label="Delivery Lead Time (days)"
                  type="number"
                  value={leadTimeDays}
                  onChange={(e) => setLeadTimeDays(Number(e.target.value))}
                />
              </div>

              {simulation && (
                <div style={{ padding: '0.85rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)', marginBottom: '0.85rem', fontSize: '0.85rem' }}>
                  <div>Simulated Daily Demand: <strong className="tabular-nums">{simulation.simDaily} units/day</strong></div>
                  <div>Projected End-of-Horizon Stock: <strong className="tabular-nums">{simulation.projectedEndStock} units</strong></div>
                  <div>
                    Estimated Stockout:{' '}
                    <Badge variant={simulation.stockoutDay ? 'coral' : 'mint'}>
                      {simulation.stockoutDay ? `Day ${simulation.stockoutDay}` : 'No Stockout'}
                    </Badge>
                  </div>
                </div>
              )}

              <Button size="sm" variant="secondary" onClick={resetSimulator}>
                <RotateCcw size={14} /> Reset Scenario
              </Button>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
