import { inventoryService } from '../../services/inventoryService';
import { Badge, Modal } from '../ui';

interface LedgerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LedgerModal({ isOpen, onClose }: LedgerModalProps) {
  const entries = inventoryService.getLedger();

  return (
    <Modal isOpen={isOpen} title="Stock Movement Ledger" onClose={onClose}>
      <div style={{ maxHeight: '360px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {entries.map((entry) => (
          <div
            key={entry.id}
            style={{
              padding: '0.7rem 0.85rem',
              borderRadius: '10px',
              border: '1px solid var(--color-border)',
              fontSize: '0.825rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
              <strong>{entry.medicineId} • {entry.batchId}</strong>
              <Badge variant={entry.delta >= 0 ? 'mint' : 'coral'}>
                {entry.delta >= 0 ? `+${entry.delta}` : entry.delta}
              </Badge>
            </div>
            <div style={{ color: 'var(--color-text-secondary)', fontSize: '0.75rem' }}>
              {entry.action} at {entry.facilityId} • {entry.timestamp} — {entry.note}
            </div>
          </div>
        ))}
      </div>
    </Modal>
  );
}
