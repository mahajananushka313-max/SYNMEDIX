import { useMemo, useState } from 'react';
import { ArrowUpDown, Check, GitCompare, X } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';
import { Badge, Button, Card, Modal, Toast } from '../components/ui';
import { procurementService, type DraftOrderStatus, type ProcurementRecommendation, type ProcurementUrgency } from '../services/procurementService';

export function ProcurementPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [sortBy, setSortBy] = useState<'urgency' | 'cost'>('urgency');
  const [compareItem, setCompareItem] = useState<ProcurementRecommendation | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const recommendations = useMemo(() => {
    void refreshKey;
    const list = procurementService.getRecommendations();
    const weight: Record<ProcurementUrgency, number> = { Critical: 0, High: 1, Moderate: 2, Low: 3 };
    return [...list].sort((a, b) =>
      sortBy === 'urgency'
        ? weight[a.urgency] - weight[b.urgency]
        : (b.estimatedCostUsd ?? 0) - (a.estimatedCostUsd ?? 0)
    );
  }, [sortBy, refreshKey]);

  const totalUnits = recommendations.reduce((s, r) => s + r.suggestedQty, 0);
  const totalCost = recommendations.reduce((s, r) => s + (r.estimatedCostUsd ?? 0), 0);

  const handleStatus = (id: string, status: DraftOrderStatus) => {
    procurementService.setDraftStatus(id, status);
    setRefreshKey((k) => k + 1);
    setToastMsg(`Draft recommendation ${id} marked as ${status} (Simulated — no real order placed).`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Procurement Intelligence</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Reorder-point optimization, supplier lead-time planning, and draft purchase recommendations.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <Badge variant="iris">Draft Recommendations Only</Badge>
          <Button size="sm" variant="secondary" onClick={() => setSortBy((s) => (s === 'urgency' ? 'cost' : 'urgency'))}>
            <ArrowUpDown size={14} /> Sort: {sortBy === 'urgency' ? 'Urgency' : 'Cost'}
          </Button>
        </div>
      </div>

      {toastMsg && <Toast message={toastMsg} variant="mint" onClose={() => setToastMsg(null)} />}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        <Card padding="1.15rem">
          <div className="metric-label">Items Below Target</div>
          <div className="tabular-nums font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>{recommendations.length}</div>
        </Card>
        <Card padding="1.15rem">
          <div className="metric-label">Suggested Order Volume</div>
          <div className="tabular-nums font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>{totalUnits.toLocaleString()} units</div>
        </Card>
        <Card padding="1.15rem">
          <div className="metric-label">Est. Draft Cost</div>
          <div className="tabular-nums font-display" style={{ fontSize: '1.65rem', fontWeight: 700 }}>\${totalCost.toLocaleString()}</div>
        </Card>
      </div>

      <Card padding="1.35rem">
        <div className="metric-label">Stock vs. Reorder Point</div>
        <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>Replenishment Gap Analysis</h2>
        <div style={{ width: '100%', height: '230px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={recommendations}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9E8EE" />
              <XAxis dataKey="medicineName" tick={{ fontSize: 11, fill: '#74758B' }} />
              <YAxis tick={{ fontSize: 12, fill: '#74758B' }} />
              <RechartsTooltip />
              <Legend />
              <Bar dataKey="usableStock" name="Usable Stock" fill="#72F1D3" radius={[6, 6, 0, 0]} />
              <Bar dataKey="reorderPoint" name="Reorder Point" fill="#8C7CFF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card padding="0">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'var(--color-bg-muted)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Medicine &amp; Facility</th>
                <th style={{ padding: '0.85rem 1rem' }}>Suggested Qty</th>
                <th style={{ padding: '0.85rem 1rem' }}>Supplier &amp; ETA</th>
                <th style={{ padding: '0.85rem 1rem' }}>Est. Cost</th>
                <th style={{ padding: '0.85rem 1rem' }}>Urgency</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recommendations.map((r) => (
                <tr key={r.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 600 }}>{r.medicineName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{r.facilityName}</div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }} className="tabular-nums">
                    {r.suggestedQty.toLocaleString()}
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div>{r.supplier}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>ETA: {r.expectedReplenishmentDate}</div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">
                    {r.estimatedCostUsd !== null ? `$${r.estimatedCostUsd.toLocaleString()}` : 'N/A'}
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge variant={r.urgency === 'Critical' ? 'coral' : r.urgency === 'High' ? 'lime' : 'iris'}>{r.urgency}</Badge>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge variant={r.status === 'Approved' ? 'mint' : r.status === 'Rejected' ? 'coral' : 'neutral'}>{r.status}</Badge>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                      <Button size="sm" variant="secondary" onClick={() => setCompareItem(r)}>
                        <GitCompare size={14} /> Compare
                      </Button>
                      {r.status === 'Draft' && (
                        <>
                          <Button size="sm" variant="primary" onClick={() => handleStatus(r.id, 'Approved')} aria-label="Approve draft">
                            <Check size={14} />
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => handleStatus(r.id, 'Rejected')} aria-label="Reject draft">
                            <X size={14} />
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={Boolean(compareItem)} title={compareItem ? `Option Comparison — ${compareItem.medicineName}` : ''} onClose={() => setCompareItem(null)}>
        {compareItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.825rem' }}>
            {compareItem.options.map((opt) => (
              <div key={opt.option} style={{ padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--color-border)', backgroundColor: 'var(--color-bg-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.3rem' }}>
                  <strong>{opt.option}</strong>
                  <Badge variant={opt.feasible ? 'mint' : 'coral'}>{opt.timeline}</Badge>
                </div>
                <div><strong>Advantages:</strong> {opt.advantages}</div>
                <div style={{ color: 'var(--color-text-secondary)' }}><strong>Risks:</strong> {opt.risks}</div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
