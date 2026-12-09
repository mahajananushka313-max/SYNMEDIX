import { useState } from 'react';
import { Check, Truck, X } from 'lucide-react';
import { Badge, Button, Card, Toast } from '../components/ui';
import { redistributionService, type TransferProposal, type TransferStatus } from '../services/redistributionService';

export function TransfersPage() {
  const [proposals, setProposals] = useState<TransferProposal[]>(() => redistributionService.getProposals());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const updateStatus = (id: string, status: TransferStatus) => {
    redistributionService.updateProposalStatus(id, status);
    setProposals(redistributionService.getProposals());
    setToastMsg(`Proposal ${id} updated to "${status}" (Simulated).`);
  };

  const badgeVariant = (status: TransferStatus) => {
    if (status === 'Approved' || status === 'Completed') return 'mint' as const;
    if (status === 'Pending approval' || status === 'In transit') return 'iris' as const;
    if (status === 'Rejected' || status === 'Cancelled') return 'coral' as const;
    return 'neutral' as const;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 className="page-title">Transfer Management</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Review, approve, and track simulated inter-facility redistribution proposals.
          </p>
        </div>
        <Badge variant="iris">Human-in-the-Loop Approval</Badge>
      </div>

      {toastMsg && <Toast message={toastMsg} variant="mint" onClose={() => setToastMsg(null)} />}

      <Card padding="0">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'var(--color-bg-muted)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Transfer ID</th>
                <th style={{ padding: '0.85rem 1rem' }}>Medicine &amp; Batch</th>
                <th style={{ padding: '0.85rem 1rem' }}>Route</th>
                <th style={{ padding: '0.85rem 1rem' }}>Qty</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Workflow Actions</th>
              </tr>
            </thead>
            <tbody>
              {proposals.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }}>{p.id}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 600 }}>{p.medicineName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>Batch {p.batchId}</div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    {p.sourceFacilityName} → {p.destFacilityName}
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{p.quantity}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge variant={badgeVariant(p.status)}>{p.status}</Badge>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                      {p.status === 'Pending approval' && (
                        <>
                          <Button size="sm" variant="primary" onClick={() => updateStatus(p.id, 'Approved')}>
                            <Check size={14} /> Approve
                          </Button>
                          <Button size="sm" variant="danger" onClick={() => updateStatus(p.id, 'Rejected')}>
                            <X size={14} /> Reject
                          </Button>
                        </>
                      )}
                      {p.status === 'Approved' && (
                        <Button size="sm" variant="ai" onClick={() => updateStatus(p.id, 'In transit')}>
                          <Truck size={14} /> Dispatch
                        </Button>
                      )}
                      {p.status === 'In transit' && (
                        <Button size="sm" variant="secondary" onClick={() => updateStatus(p.id, 'Completed')}>
                          Mark Completed
                        </Button>
                      )}
                    </div>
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
