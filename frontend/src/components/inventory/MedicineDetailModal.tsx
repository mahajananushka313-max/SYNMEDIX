import { inventoryService } from '../../services/inventoryService';
import type { MedicineInventoryItem } from '../../types';
import { Badge, Modal } from '../ui';

interface MedicineDetailModalProps {
  item: MedicineInventoryItem | null;
  onClose: () => void;
}

export function MedicineDetailModal({ item, onClose }: MedicineDetailModalProps) {
  if (!item) return null;

  const allFacilityStock = inventoryService
    .getInventory()
    .filter((i) => i.medicineId === item.medicineId);
  const totalNetworkStock = allFacilityStock.reduce((sum, i) => sum + i.availableQty, 0);
  const fefoBatches = inventoryService.getFefoBatches(item.medicineId, item.facilityId);

  return (
    <Modal isOpen={Boolean(item)} title={`${item.medicineName} (${item.medicineId})`} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.85rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <span style={{ color: 'var(--color-text-secondary)' }}>
            {item.genericName} • {item.strength} • {item.dosageForm}
          </span>
          <Badge variant={item.status === 'Critical' ? 'coral' : item.status === 'Low' ? 'lime' : 'mint'}>
            {item.status}
          </Badge>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Total Network Stock</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {totalNetworkStock.toLocaleString()} units
            </div>
          </div>
          <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Days Remaining ({item.facilityName})</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {item.daysRemaining} days
            </div>
          </div>
        </div>

        <div>
          <div className="metric-label" style={{ marginBottom: '0.4rem' }}>FEFO Batch Queue (Earliest Expiry First)</div>
          {fefoBatches.length === 0 ? (
            <div style={{ color: 'var(--color-text-secondary)' }}>No active batches at this facility.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {fefoBatches.map((b, idx) => (
                <div
                  key={b.batchId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '0.5rem 0.75rem',
                    borderRadius: '8px',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <span>
                    <strong>#{idx + 1} {b.batchId}</strong> • Exp: {b.expiryDate}
                  </span>
                  <span className="tabular-nums" style={{ fontWeight: 600 }}>{b.quantity} units</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'rgba(140, 124, 255, 0.1)', border: '1px solid rgba(140, 124, 255, 0.25)' }}>
          <div className="metric-label" style={{ color: '#4E3EC7' }}>AI Recommendation</div>
          <div style={{ marginTop: '0.25rem', color: 'var(--color-text-primary)' }}>
            {item.status === 'Critical' || item.status === 'Low'
              ? `Prioritize FEFO consumption and initiate redistribution from Central Medical Warehouse.`
              : `Stock levels healthy. Maintain standard replenishment cadence.`}
          </div>
        </div>
      </div>
    </Modal>
  );
}
