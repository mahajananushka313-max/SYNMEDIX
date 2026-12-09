import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, Sparkles } from 'lucide-react';
import { Badge, Button, Card, Input, Modal, Toast } from '../components/ui';
import { stockoutService, type StockoutRecord, type StockoutThresholds } from '../services/stockoutService';

export function StockoutIntelligencePage() {
  const [thresholds, setThresholds] = useState<StockoutThresholds>({
    criticalDays: 5,
    highDays: 10,
    moderateDays: 20,
  });
  const [selected, setSelected] = useState<StockoutRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const navigate = useNavigate();

  const records = useMemo(() => stockoutService.evaluate(thresholds), [thresholds]);

  const badgeVariant = (tier: StockoutRecord['riskTier']) => {
    if (tier === 'Critical') return 'coral' as const;
    if (tier === 'High') return 'lime' as const;
    if (tier === 'Moderate') return 'iris' as const;
    return 'mint' as const;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Stockout Intelligence</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Early-warning stockout coverage analysis accounting for lead times, safety stock, and reservations.
          </p>
        </div>
        <Badge variant="coral">{records.filter((r) => r.riskTier === 'Critical').length} Critical Risks</Badge>
      </div>

      {toastMsg && <Toast message={toastMsg} variant="mint" onClose={() => setToastMsg(null)} />}

      {/* Configurable Risk Thresholds */}
      <Card padding="1rem">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem', alignItems: 'end' }}>
          <Input
            label="Critical Threshold (≤ days)"
            type="number"
            min={1}
            value={thresholds.criticalDays}
            onChange={(e) => setThresholds((t) => ({ ...t, criticalDays: Number(e.target.value) || 1 }))}
          />
          <Input
            label="High Risk Threshold (≤ days)"
            type="number"
            min={2}
            value={thresholds.highDays}
            onChange={(e) => setThresholds((t) => ({ ...t, highDays: Number(e.target.value) || 2 }))}
          />
          <Input
            label="Moderate Threshold (≤ days)"
            type="number"
            min={3}
            value={thresholds.moderateDays}
            onChange={(e) => setThresholds((t) => ({ ...t, moderateDays: Number(e.target.value) || 3 }))}
          />
        </div>
      </Card>

      {/* Shortage Intelligence Table */}
      <Card padding="0">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'var(--color-bg-muted)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Medicine</th>
                <th style={{ padding: '0.85rem 1rem' }}>Facility</th>
                <th style={{ padding: '0.85rem 1rem' }}>Usable Stock</th>
                <th style={{ padding: '0.85rem 1rem' }}>Daily Burn</th>
                <th style={{ padding: '0.85rem 1rem' }}>Days Left</th>
                <th style={{ padding: '0.85rem 1rem' }}>Est. Stockout</th>
                <th style={{ padding: '0.85rem 1rem' }}>Lead Time</th>
                <th style={{ padding: '0.85rem 1rem' }}>Risk</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 600 }}>{r.medicineName}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{r.facilityName}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{r.usableStock.toLocaleString()}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{r.predictedDailyConsumption}/day</td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }} className="tabular-nums">{r.daysRemaining}d</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{r.estimatedStockoutDate}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{r.leadTimeDays}d</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge variant={badgeVariant(r.riskTier)}>{r.riskTier}</Badge>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    <Button size="sm" variant="secondary" onClick={() => setSelected(r)}>
                      Inspect <ArrowRight size={14} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Shortage Detail & AI Explanation Modal */}
      <Modal
        isOpen={Boolean(selected)}
        title={selected ? `${selected.medicineName} — ${selected.facilityName}` : ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem' }}>
            <div style={{ padding: '0.85rem', borderRadius: '12px', backgroundColor: 'rgba(140, 124, 255, 0.1)', border: '1px solid rgba(140, 124, 255, 0.25)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: '#4E3EC7', marginBottom: '0.3rem' }}>
                <Sparkles size={15} /> Why is this medicine at risk?
              </div>
              <p style={{ margin: 0, color: 'var(--color-text-primary)', lineHeight: 1.5 }}>{selected.explanation}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div style={{ padding: '0.7rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
                <div className="metric-label">Safety Stock Threshold</div>
                <div className="tabular-nums font-display" style={{ fontSize: '1.15rem', fontWeight: 700 }}>{selected.safetyStock} units</div>
              </div>
              <div style={{ padding: '0.7rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
                <div className="metric-label">Incoming Scheduled</div>
                <div className="tabular-nums font-display" style={{ fontSize: '1.15rem', fontWeight: 700 }}>{selected.incomingStock} units</div>
              </div>
            </div>

            <div>
              <div className="metric-label" style={{ marginBottom: '0.35rem' }}>Alternative Facilities with Surplus</div>
              {selected.surplusFacilities.length === 0 ? (
                <div style={{ color: 'var(--color-text-secondary)' }}>No surplus facilities currently available.</div>
              ) : (
                selected.surplusFacilities.map((sf) => (
                  <div key={sf.facilityName} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.45rem 0', borderBottom: '1px solid var(--color-border)' }}>
                    <span>{sf.facilityName}</span>
                    <strong className="tabular-nums">{sf.availableQty.toLocaleString()} units</strong>
                  </div>
                ))
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <Button size="sm" variant="ai" onClick={() => { setSelected(null); navigate('/redistribution'); }}>
                Request Redistribution
              </Button>
              <Button size="sm" variant="primary" onClick={() => { setSelected(null); navigate('/procurement'); }}>
                Initiate Procurement
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  setToastMsg(`Escalated ${selected.medicineName} risk at ${selected.facilityName} to administrator`);
                  setSelected(null);
                }}
              >
                <AlertTriangle size={14} /> Escalate
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
