import { useMemo, useState } from 'react';
import { ArrowUpDown, Eye, History, Layers } from 'lucide-react';
import { LedgerModal } from '../components/inventory/LedgerModal';
import { MedicineDetailModal } from '../components/inventory/MedicineDetailModal';
import { StockActionModal } from '../components/inventory/StockActionModal';
import { Badge, Button, Card, Input, Pagination, Select, Toast } from '../components/ui';
import { inventoryService } from '../services/inventoryService';
import type { MedicineInventoryItem, StockStatus } from '../types';

export function InventoryPage() {
  const [inventory, setInventory] = useState<MedicineInventoryItem[]>(() => inventoryService.getInventory());
  const [search, setSearch] = useState('');
  const [facilityFilter, setFacilityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<'All' | StockStatus>('All');
  const [sortBy, setSortBy] = useState<'risk' | 'quantity'>('risk');
  const [page, setPage] = useState(1);
  const pageSize = 5;

  const [detailItem, setDetailItem] = useState<MedicineInventoryItem | null>(null);
  const [actionItem, setActionItem] = useState<MedicineInventoryItem | null>(null);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const facilities = useMemo(() => Array.from(new Set(inventory.map((i) => i.facilityName))), [inventory]);
  const categories = useMemo(() => Array.from(new Set(inventory.map((i) => i.category))), [inventory]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = inventory.filter((i) => {
      const matchesSearch =
        !q || i.medicineName.toLowerCase().includes(q) || i.medicineId.toLowerCase().includes(q);
      const matchesFac = facilityFilter === 'All' || i.facilityName === facilityFilter;
      const matchesCat = categoryFilter === 'All' || i.category === categoryFilter;
      const matchesStatus = statusFilter === 'All' || i.status === statusFilter;
      return matchesSearch && matchesFac && matchesCat && matchesStatus;
    });

    const riskWeight: Record<StockStatus, number> = { Critical: 0, Low: 1, Optimal: 2, Surplus: 3 };
    return [...list].sort((a, b) =>
      sortBy === 'risk'
        ? riskWeight[a.status] - riskWeight[b.status]
        : b.availableQty - a.availableQty
    );
  }, [inventory, search, facilityFilter, categoryFilter, statusFilter, sortBy]);

  const refreshInventory = () => setInventory(inventoryService.getInventory());

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Medicine Inventory</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Multi-facility stock levels, FEFO batch allocation, and immutable movement ledger.
          </p>
        </div>

        <Button variant="secondary" onClick={() => setLedgerOpen(true)}>
          <History size={15} /> View Stock Ledger
        </Button>
      </div>

      {toastMsg && <Toast message={toastMsg} variant="mint" onClose={() => setToastMsg(null)} />}

      <Card padding="1rem">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
          <Input placeholder="Search medicine or ID..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select value={facilityFilter} onChange={(e) => setFacilityFilter(e.target.value)}>
            <option value="All">All Facilities</option>
            {facilities.map((f) => <option key={f} value={f}>{f}</option>)}
          </Select>
          <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="All">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'All' | StockStatus)}>
            <option value="All">All Stock Statuses</option>
            <option value="Critical">Critical</option>
            <option value="Low">Low</option>
            <option value="Optimal">Optimal</option>
            <option value="Surplus">Surplus</option>
          </Select>
          <Button variant="secondary" onClick={() => setSortBy((s) => (s === 'risk' ? 'quantity' : 'risk'))}>
            <ArrowUpDown size={15} /> Sort: {sortBy === 'risk' ? 'Risk' : 'Quantity'}
          </Button>
        </div>
      </Card>

      <Card padding="0">
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--color-border)', textAlign: 'left', backgroundColor: 'var(--color-bg-muted)' }}>
                <th style={{ padding: '0.85rem 1rem' }}>Medicine</th>
                <th style={{ padding: '0.85rem 1rem' }}>Facility</th>
                <th style={{ padding: '0.85rem 1rem' }}>Available / Reserved</th>
                <th style={{ padding: '0.85rem 1rem' }}>Min Threshold</th>
                <th style={{ padding: '0.85rem 1rem' }}>Avg Daily</th>
                <th style={{ padding: '0.85rem 1rem' }}>Days Left</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice((page - 1) * pageSize, page * pageSize).map((item) => (
                <tr key={item.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <div style={{ fontWeight: 600 }}>{item.medicineName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-text-secondary)' }}>
                      {item.medicineId} • {item.genericName} • {item.dosageForm}
                    </div>
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>{item.facilityName}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">
                    <strong>{item.availableQty.toLocaleString()}</strong> / {item.reservedQty}
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{item.minThreshold}</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{item.avgDailyConsumption}/day</td>
                  <td style={{ padding: '0.85rem 1rem' }} className="tabular-nums">{item.daysRemaining}d</td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <Badge variant={item.status === 'Critical' ? 'coral' : item.status === 'Low' ? 'lime' : item.status === 'Surplus' ? 'iris' : 'mint'}>
                      {item.status}
                    </Badge>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.35rem' }}>
                      <Button size="sm" variant="ghost" onClick={() => setDetailItem(item)} aria-label="View medicine details">
                        <Eye size={15} />
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => setActionItem(item)}>
                        <Layers size={14} /> Stock Action
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={page}
          totalPages={Math.max(1, Math.ceil(filtered.length / pageSize))}
          onPageChange={setPage}
        />
      </Card>

      <MedicineDetailModal item={detailItem} onClose={() => setDetailItem(null)} />
      <StockActionModal
        item={actionItem}
        onClose={() => setActionItem(null)}
        onSuccess={(msg) => {
          refreshInventory();
          setToastMsg(msg);
        }}
      />
      <LedgerModal isOpen={ledgerOpen} onClose={() => setLedgerOpen(false)} />
    </div>
  );
}
