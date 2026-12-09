import { useMemo, useState } from 'react';
import { Badge, Card, Input, Select } from '../components/ui';
import { inventoryService } from '../services/inventoryService';
import type { BatchStatus } from '../types';

export function BatchesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BatchStatus>('All');
  const batches = inventoryService.getBatches();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batches.filter((b) => {
      const matchesSearch =
        !q ||
        b.batchId.toLowerCase().includes(q) ||
        b.medicineName.toLowerCase().includes(q) ||
        b.facilityName.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [batches, search, statusFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 className="page-title">Batch &amp; Expiry Tracking (FEFO)</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Batches ordered by First Expiry, First Out (FEFO) priority for consumption and redistribution.
          </p>
        </div>
        <Badge variant="lime">FEFO Priority Active</Badge>
      </div>

      <Card padding="1rem">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem' }}>
          <Input placeholder="Search batch ID, medicine, or facility..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'All' | BatchStatus)}>
            <option value="All">All Batch Statuses</option>
            <option value="Active">Active</option>
            <option value="Expiring Soon">Expiring Soon</option>
            <option value="Expired">Expired</option>
            <option value="Depleted">Depleted</option>
          </Select>
        </div>
      </Card>

      <Card padding="0">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'var(--color-bg-muted)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Batch ID</th>
                <th style={{ padding: '0.85rem 1rem' }}>Medicine</th>
                <th style={{ padding: '0.85rem 1rem' }}>Facility</th>
                <th style={{ padding: '0.85rem 1rem' }}>Quantity</th>
                <th style={{ padding: '0.85rem 1rem' }}>Expiry Date</th>
                <th style={{ padding: '0.85rem 1rem' }}>Supplier &amp; Storage</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((b) => (
                <tr key={b.batchId} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700 }}>{b.batchId}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{b.medicineName}</td>
                  <td style={{ padding: '0.85rem 1rem' }}>{b.facilityName}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{b.quantity.toLocaleString()}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{b.expiryDate}</td>
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--color-text-secondary)' }}>
                    {b.supplier} • {b.storageReq}
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge variant={b.status === 'Expiring Soon' ? 'coral' : b.status === 'Active' ? 'mint' : 'neutral'}>
                      {b.status}
                    </Badge>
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
