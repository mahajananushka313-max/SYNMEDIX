import type { FacilityRecord } from '../../types';
import { Badge, Modal } from '../ui';

interface FacilityDetailModalProps {
  facility: FacilityRecord | null;
  onClose: () => void;
}

export function FacilityDetailModal({ facility, onClose }: FacilityDetailModalProps) {
  if (!facility) return null;

  const statusVariant =
    facility.healthStatus === 'Healthy' ? 'mint' : facility.healthStatus === 'Attention' ? 'lime' : 'coral';

  return (
    <Modal isOpen={Boolean(facility)} title={`${facility.name} (${facility.id})`} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <Badge variant="neutral">{facility.type}</Badge>
          <Badge variant={statusVariant}>{facility.healthStatus}</Badge>
        </div>

        <div style={{ fontSize: '0.85rem', color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          <div><strong>Address:</strong> {facility.address}, {facility.city}</div>
          <div><strong>Contact:</strong> {facility.contact}</div>
          <div><strong>Coordinates:</strong> {facility.lat.toFixed(4)}, {facility.lng.toFixed(4)}</div>
          <div><strong>Last Sync:</strong> {facility.lastSync}</div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
          <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Availability</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {facility.availabilityPct}%
            </div>
          </div>
          <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Medicines Tracked</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {facility.medicinesTracked}
            </div>
          </div>
          <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Shortage Predictions</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.25rem', fontWeight: 700, color: '#B8321F' }}>
              {facility.shortageCount}
            </div>
          </div>
          <div style={{ padding: '0.75rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Expiry Risks / Transfers</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.25rem', fontWeight: 700 }}>
              {facility.expiryRiskCount} / {facility.pendingTransfers}
            </div>
          </div>
        </div>

        <div>
          <div className="metric-label" style={{ marginBottom: '0.4rem' }}>Recent Activity</div>
          <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.825rem', color: 'var(--color-text-secondary)' }}>
            {facility.recentActivity.map((act, i) => (
              <li key={i} style={{ marginBottom: '0.25rem' }}>{act}</li>
            ))}
          </ul>
        </div>
      </div>
    </Modal>
  );
}
