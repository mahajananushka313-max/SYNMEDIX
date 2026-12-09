import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { RedistributionMap } from '../components/redistribution/RedistributionMap';
import { Badge, Button, Card, Input, Toast } from '../components/ui';
import { redistributionService, type RedistributionRecommendation } from '../services/redistributionService';

export function RedistributionPage() {
  const recommendations = useMemo(() => redistributionService.computeRecommendations(14), []);
  const [selected, setSelected] = useState<RedistributionRecommendation | null>(recommendations[0] ?? null);
  const [proposedQty, setProposedQty] = useState<number>(recommendations[0]?.recommendedQty ?? 0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const handleSelect = (rec: RedistributionRecommendation) => {
    setSelected(rec);
    setProposedQty(rec.recommendedQty);
  };

  const handleSubmitProposal = () => {
    if (!selected) return;
    const safeQty = Math.min(Math.max(1, proposedQty), selected.transferableSurplus);
    const proposal = redistributionService.submitProposal(selected, safeQty);
    setToastMsg(`Simulated transfer proposal ${proposal.id} submitted for approval (${safeQty} units).`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Smart Redistribution Engine</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Deterministic surplus-to-shortage matching with FEFO batching, safety-stock protection, and human approval.
          </p>
        </div>
        <Badge variant="iris">Simulated Proposals Only</Badge>
      </div>

      {toastMsg && <Toast message={toastMsg} variant="mint" onClose={() => setToastMsg(null)} />}

      <RedistributionMap selected={selected} />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
        {/* Matching Table */}
        <Card padding="0">
          <div style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--color-border)' }}>
            <div className="metric-label">Ranked Matches</div>
            <h2 className="section-heading" style={{ marginTop: '0.15rem' }}>Redistribution Matching Table</h2>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.825rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'var(--color-bg-muted)' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Medicine</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Route</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Qty</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Transit</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Score</th>
                </tr>
              </thead>
              <tbody>
                {recommendations.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                      No feasible redistribution matches found under current safety-stock constraints.
                    </td>
                  </tr>
                ) : (
                  recommendations.map((rec) => (
                    <tr
                      key={rec.id}
                      onClick={() => handleSelect(rec)}
                      style={{
                        borderBottom: '1px solid var(--color-border)',
                        cursor: 'pointer',
                        backgroundColor: selected?.id === rec.id ? 'rgba(140, 124, 255, 0.08)' : 'transparent',
                      }}
                    >
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{rec.medicineName}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        {rec.sourceFacilityName} → {rec.destFacilityName}
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }} className="tabular-nums">{rec.recommendedQty}</td>
                      <td style={{ padding: '0.75rem 1rem' }} className="tabular-nums">{rec.transitHours}h ({rec.distanceKm}km)</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <Badge variant="mint">{rec.score}/100</Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recommendation Detail & Proposal Workflow */}
        <Card padding="1.35rem">
          {!selected ? (
            <div style={{ color: 'var(--color-text-secondary)' }}>Select a match to inspect details and submit a proposal.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem', fontSize: '0.85rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700, color: '#4E3EC7' }}>
                  <Sparkles size={16} /> Recommendation Detail
                </div>
                <Badge variant="iris">Batch {selected.batchId}</Badge>
              </div>

              <div><strong>Why recommended:</strong> {selected.explanation.whyRecommended}</div>
              <div><strong>Source protection:</strong> {selected.explanation.whySourceCanSpare}</div>
              <div><strong>Destination gain:</strong> {selected.explanation.destinationGain}</div>
              <div style={{ color: '#B8321F' }}><strong>If no transfer:</strong> {selected.explanation.noTransferRisk}</div>

              <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
                <div className="metric-label" style={{ marginBottom: '0.35rem' }}>Constraints Verified</div>
                <ul style={{ margin: 0, paddingLeft: '1.1rem', color: 'var(--color-text-secondary)' }}>
                  {selected.explanation.constraintsChecked.map((c, idx) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ flex: 1, minWidth: '160px' }}>
                  <Input
                    label={`Proposed Qty (Max ${selected.transferableSurplus})`}
                    type="number"
                    min={1}
                    max={selected.transferableSurplus}
                    value={proposedQty}
                    onChange={(e) => setProposedQty(Number(e.target.value))}
                  />
                </div>
                <Button variant="ai" onClick={handleSubmitProposal}>
                  <CheckCircle2 size={15} /> Submit Simulated Proposal <ArrowRight size={14} />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
