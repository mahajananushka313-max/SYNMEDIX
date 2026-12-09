import { useMemo, useState } from 'react';
import { Download, Edit2, Eye, Plus, PowerOff } from 'lucide-react';
import { FacilityDetailModal } from '../components/facilities/FacilityDetailModal';
import { FacilityFormModal } from '../components/facilities/FacilityFormModal';
import { FacilityMap } from '../components/facilities/FacilityMap';
import { Badge, Button, Card, Input, Modal, Select, Toast } from '../components/ui';
import { facilityService } from '../services/facilityService';
import type { FacilityHealthStatus, FacilityRecord, FacilityType } from '../types';

export function FacilitiesPage() {
  const [facilities, setFacilities] = useState<FacilityRecord[]>(() => facilityService.getAll());
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | FacilityType>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | FacilityHealthStatus>('All');

  const [selectedFacility, setSelectedFacility] = useState<FacilityRecord | null>(null);
  const [editingFacility, setEditingFacility] = useState<FacilityRecord | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [confirmDeactivate, setConfirmDeactivate] = useState<FacilityRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const filteredFacilities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return facilities.filter((f) => {
      const matchesSearch =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.id.toLowerCase().includes(q) ||
        f.city.toLowerCase().includes(q);
      const matchesType = typeFilter === 'All' || f.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || f.healthStatus === statusFilter;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [facilities, search, typeFilter, statusFilter]);

  const handleSaveFacility = (data: Parameters<typeof facilityService.create>[0]) => {
    if (editingFacility) {
      facilityService.update(editingFacility.id, data);
      setToastMsg(`Updated ${data.name}`);
    } else {
      facilityService.create(data);
      setToastMsg(`Added ${data.name} to SYNMEDIX network`);
    }
    setFacilities(facilityService.getAll());
    setEditingFacility(null);
  };

  const handleDeactivate = () => {
    if (!confirmDeactivate) return;
    facilityService.deactivate(confirmDeactivate.id);
    setFacilities(facilityService.getAll());
    setToastMsg(`Deactivated ${confirmDeactivate.name}`);
    setConfirmDeactivate(null);
  };

  const handleExport = () => {
    const csv = facilityService.exportCsv(filteredFacilities);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'synmedix-facilities.csv';
    link.click();
    URL.revokeObjectURL(url);
    setToastMsg('Exported facility directory to CSV');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Healthcare Facilities</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Manage connected hospitals, clinics, district stores, and regional warehouses.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={handleExport}>
            <Download size={15} /> Export CSV
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setEditingFacility(null);
              setFormOpen(true);
            }}
          >
            <Plus size={15} /> Add Facility
          </Button>
        </div>
      </div>

      {toastMsg && <Toast message={toastMsg} variant="mint" onClose={() => setToastMsg(null)} />}

      {/* Search & Filters */}
      <Card padding="1rem">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem' }}>
          <Input
            placeholder="Search by ID, name, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as 'All' | FacilityType)}>
            <option value="All">All Facility Types</option>
            <option value="Government Hospital">Government Hospital</option>
            <option value="Private Hospital">Private Hospital</option>
            <option value="Community Health Centre">Community Health Centre</option>
            <option value="Primary Health Centre">Primary Health Centre</option>
            <option value="District Medical Store">District Medical Store</option>
            <option value="Central Medical Warehouse">Central Medical Warehouse</option>
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'All' | FacilityHealthStatus)}>
            <option value="All">All Risk Statuses</option>
            <option value="Healthy">Healthy</option>
            <option value="Attention">Attention</option>
            <option value="Critical">Critical</option>
          </Select>
        </div>
      </Card>

      {/* Interactive Map */}
      <FacilityMap facilities={filteredFacilities} onSelectFacility={setSelectedFacility} />

      {/* Directory Table */}
      <Card padding="0">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'var(--color-bg-muted)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Facility</th>
                <th style={{ padding: '0.85rem 1rem' }}>Type</th>
                <th style={{ padding: '0.85rem 1rem' }}>City</th>
                <th style={{ padding: '0.85rem 1rem' }}>Capacity</th>
                <th style={{ padding: '0.85rem 1rem' }}>Tracked</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem' }}>Last Sync</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredFacilities.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-secondary)' }}>
                    No facilities match the current search or filters.
                  </td>
                </tr>
              ) : (
                filteredFacilities.map((f) => (
                  <tr
                    key={f.id}
                    style={{
                      borderBottom: '1px solid var(--color-border)',
                      opacity: f.active ? 1 : 0.55,
                    }}
                  >
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ fontWeight: 600 }}>{f.name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>{f.id}</div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>{f.type}</td>
                    <td style={{ padding: '0.85rem 1rem' }}>{f.city}</td>
                    <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">
                      {f.storageCapacity.toLocaleString()}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">
                      {f.medicinesTracked}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <Badge variant={f.healthStatus === 'Healthy' ? 'mint' : f.healthStatus === 'Attention' ? 'lime' : 'coral'}>
                        {f.active ? f.healthStatus : 'Inactive'}
                      </Badge>
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-secondary)' }}>{f.lastSync}</td>
                    <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                        <Button size="sm" variant="ghost" onClick={() => setSelectedFacility(f)} aria-label={`View ${f.name}`}>
                          <Eye size={15} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingFacility(f);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${f.name}`}
                        >
                          <Edit2 size={15} />
                        </Button>
                        {f.active && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeactivate(f)}
                            aria-label={`Deactivate ${f.name}`}
                          >
                            <PowerOff size={15} color="#FF806B" />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <FacilityDetailModal facility={selectedFacility} onClose={() => setSelectedFacility(null)} />

      <FacilityFormModal
        isOpen={formOpen}
        initialData={editingFacility}
        onClose={() => {
          setFormOpen(false);
          setEditingFacility(null);
        }}
        onSave={handleSaveFacility}
      />

      <Modal
        isOpen={Boolean(confirmDeactivate)}
        title="Deactivate Facility"
        onClose={() => setConfirmDeactivate(null)}
      >
        <p style={{ margin: '0 0 1.25rem', color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
          Are you sure you want to deactivate <strong>{confirmDeactivate?.name}</strong> ({confirmDeactivate?.id})? It will
          no longer receive automated redistribution proposals.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
          <Button variant="secondary" onClick={() => setConfirmDeactivate(null)}>Cancel</Button>
          <Button variant="danger" onClick={handleDeactivate}>Deactivate Facility</Button>
        </div>
      </Modal>
    </div>
  );
}
