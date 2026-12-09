import { useState } from 'react';
import { Building2, Trash2 } from 'lucide-react';
import { facilityService } from '../../services/facilityService';
import type { FacilityRecord } from '../../types';
import { Badge, Button, Card, Input, Modal, Select } from '../ui';

interface OrganizationFacilitiesSectionProps {
  onDirty: () => void;
  onToast: (msg: string) => void;
}

export function OrganizationFacilitiesSection({ onDirty, onToast }: OrganizationFacilitiesSectionProps) {
  const [orgName, setOrgName] = useState('SYNMEDIX Regional Health Network');
  const [orgType, setOrgType] = useState('Multi-Hospital Healthcare Network');
  const [hqLocation, setHqLocation] = useState('New York, NY');
  const [facilities, setFacilities] = useState<FacilityRecord[]>(() => facilityService.getAll());
  const [selectedFacId, setSelectedFacId] = useState<string>(facilities[0]?.id ?? '');
  const [thresholdsByFac, setThresholdsByFac] = useState<Record<string, number>>({});
  const [confirmRemove, setConfirmRemove] = useState<FacilityRecord | null>(null);

  const selectedFac = facilities.find((f) => f.id === selectedFacId);
  const currentThreshold = thresholdsByFac[selectedFacId] ?? 14;

  const handleRemove = () => {
    if (!confirmRemove) return;
    facilityService.deactivate(confirmRemove.id);
    setFacilities(facilityService.getAll());
    onDirty();
    onToast(`Deactivated ${confirmRemove.name}`);
    setConfirmRemove(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <Card padding="1.5rem">
        <div className="metric-label">Organization Profile</div>
        <h2 className="section-heading" style={{ marginTop: '0.2rem', marginBottom: '1rem' }}>
          Organization &amp; Network Identity
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.85rem' }}>
          <Input label="Organization Name" value={orgName} onChange={(e) => { setOrgName(e.target.value); onDirty(); }} />
          <Input label="Organization Type" value={orgType} onChange={(e) => { setOrgType(e.target.value); onDirty(); }} />
          <Input label="Organization ID" value="ORG-SYN-2026" disabled />
          <Input label="Headquarters Location" value={hqLocation} onChange={(e) => { setHqLocation(e.target.value); onDirty(); }} />
        </div>
        <div style={{ marginTop: '0.85rem' }}>
          <Badge variant="mint">{facilities.filter((f) => f.active).length} Active Registered Facilities</Badge>
        </div>
      </Card>

      <Card padding="1.5rem">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <div className="metric-label">Isolated Per-Facility Settings</div>
            <h2 className="section-heading" style={{ marginTop: '0.2rem' }}>Facility-Specific Configuration</h2>
          </div>
          <Select value={selectedFacId} onChange={(e) => setSelectedFacId(e.target.value)}>
            {facilities.map((f) => (
              <option key={f.id} value={f.id}>{f.name} ({f.id})</option>
            ))}
          </Select>
        </div>

        {selectedFac && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem', alignItems: 'end' }}>
            <Input
              label={`Safety Stock Horizon (days) — ${selectedFac.id}`}
              type="number"
              min={3}
              value={currentThreshold}
              onChange={(e) => {
                setThresholdsByFac((prev) => ({ ...prev, [selectedFac.id]: Number(e.target.value) || 3 }));
                onDirty();
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Building2 size={16} color="var(--color-text-secondary)" />
              <span style={{ fontSize: '0.85rem' }}>Status: <strong>{selectedFac.active ? selectedFac.healthStatus : 'Inactive'}</strong></span>
            </div>
            {selectedFac.active && (
              <Button size="sm" variant="danger" onClick={() => setConfirmRemove(selectedFac)}>
                <Trash2 size={14} /> Deactivate Facility
              </Button>
            )}
          </div>
        )}
      </Card>

      <Modal isOpen={Boolean(confirmRemove)} title="Confirm Facility Deactivation" onClose={() => setConfirmRemove(null)}>
        <p style={{ margin: '0 0 1.25rem', fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
          Are you sure you want to deactivate <strong>{confirmRemove?.name}</strong>?
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <Button variant="secondary" onClick={() => setConfirmRemove(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleRemove}>Deactivate</Button>
        </div>
      </Modal>
    </div>
  );
}
