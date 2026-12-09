import { useMemo, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis } from 'recharts';
import { SynmedixLogo } from '../components/brand/SynmedixLogo';
import { Badge, Button, Card, Select, Toast } from '../components/ui';
import { facilityService } from '../services/facilityService';
import { inventoryService } from '../services/inventoryService';

const REPORT_TYPES = [
  'Inventory Health Report',
  'Medicine Consumption Report',
  'Stockout Risk Report',
  'Expiry and Wastage Report',
  'Redistribution Report',
  'Procurement Report',
  'Facility Performance Report',
  'Network-Wide Supply Intelligence Report',
] as const;

export function ReportsPage() {
  const [reportType, setReportType] = useState<string>(REPORT_TYPES[0]);
  const [dateRange, setDateRange] = useState('30d');
  const [facilityFilter, setFacilityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [riskFilter, setRiskFilter] = useState('All');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const inventory = useMemo(() => inventoryService.getInventory(), []);
  const facilities = useMemo(() => facilityService.getAll(), []);

  const categories = useMemo(() => Array.from(new Set(inventory.map((i) => i.category))), [inventory]);

  const filtered = useMemo(() => {
    return inventory.filter((i) => {
      const matchFac = facilityFilter === 'All' || i.facilityName === facilityFilter;
      const matchCat = categoryFilter === 'All' || i.category === categoryFilter;
      const matchRisk = riskFilter === 'All' || i.status === riskFilter;
      return matchFac && matchCat && matchRisk;
    });
  }, [inventory, facilityFilter, categoryFilter, riskFilter]);

  const totalUnits = filtered.reduce((s, i) => s + i.availableQty, 0);
  const criticalCount = filtered.filter((i) => i.status === 'Critical' || i.status === 'Low').length;

  const handleExportCsv = () => {
    const headers = ['Medicine ID', 'Medicine', 'Category', 'Facility', 'Available Qty', 'Days Left', 'Status'];
    const rows = filtered.map((i) => [
      i.medicineId,
      `"${i.medicineName}"`,
      `"${i.category}"`,
      `"${i.facilityName}"`,
      i.availableQty,
      i.daysRemaining,
      i.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${reportType.toLowerCase().replace(/\s+/g, '-')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setToastMsg(`Exported ${reportType} to CSV.`);
  };

  const handleExportPdf = () => {
    window.print();
    setToastMsg('Opened print/PDF dialog for report export.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 className="page-title">Reports &amp; Analytics</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Generate auditable supply chain reports with live filters and CSV/PDF export.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem' }}>
          <Button variant="secondary" onClick={handleExportCsv}>
            <Download size={15} /> Export CSV
          </Button>
          <Button variant="primary" onClick={handleExportPdf}>
            <Printer size={15} /> Export PDF
          </Button>
        </div>
      </div>

      {toastMsg && <Toast message={toastMsg} variant="mint" onClose={() => setToastMsg(null)} />}

      {/* Report Type & Filters */}
      <Card padding="1rem">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.75rem' }}>
          <Select label="Report Type" value={reportType} onChange={(e) => setReportType(e.target.value)}>
            {REPORT_TYPES.map((rt) => <option key={rt} value={rt}>{rt}</option>)}
          </Select>
          <Select label="Date Range" value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            <option value="14d">Last 14 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="60d">Last 60 Days</option>
          </Select>
          <Select label="Facility" value={facilityFilter} onChange={(e) => setFacilityFilter(e.target.value)}>
            <option value="All">All Facilities</option>
            {facilities.map((f) => <option key={f.id} value={f.name}>{f.name}</option>)}
          </Select>
          <Select label="Category" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
            <option value="All">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
          <Select label="Risk Level" value={riskFilter} onChange={(e) => setRiskFilter(e.target.value)}>
            <option value="All">All Risk Levels</option>
            <option value="Critical">Critical</option>
            <option value="Low">Low</option>
            <option value="Optimal">Optimal</option>
            <option value="Surplus">Surplus</option>
          </Select>
        </div>
      </Card>

      {/* Branded Report Preview */}
      <Card padding="1.5rem">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem', marginBottom: '1.25rem' }}>
          <SynmedixLogo variant="compact" theme="light" />
          <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
            <div><strong>{reportType}</strong></div>
            <div>Generated: {new Date().toLocaleDateString()} • Window: {dateRange}</div>
            <div>Filters: {facilityFilter} / {categoryFilter} / {riskFilter}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
          <div style={{ padding: '0.85rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Records Included</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{filtered.length}</div>
          </div>
          <div style={{ padding: '0.85rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Total Usable Units</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{totalUnits.toLocaleString()}</div>
          </div>
          <div style={{ padding: '0.85rem', borderRadius: '10px', backgroundColor: 'var(--color-bg-muted)' }}>
            <div className="metric-label">Low / Critical Items</div>
            <div className="tabular-nums font-display" style={{ fontSize: '1.4rem', fontWeight: 700, color: '#B8321F' }}>{criticalCount}</div>
          </div>
        </div>

        <div style={{ width: '100%', height: '240px', marginBottom: '1.25rem' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={filtered}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E9E8EE" />
              <XAxis dataKey="medicineName" tick={{ fontSize: 11, fill: '#74758B' }} />
              <YAxis tick={{ fontSize: 12, fill: '#74758B' }} />
              <RechartsTooltip />
              <Bar dataKey="availableQty" name="Available Units" fill="#8C7CFF" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem', fontSize: '0.825rem' }}>
          <div style={{ padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
            <div className="metric-label" style={{ marginBottom: '0.35rem' }}>Key Findings</div>
            <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
              {criticalCount > 0
                ? `${criticalCount} medicine-facility pair(s) are currently below optimal coverage thresholds and require replenishment or redistribution.`
                : 'All filtered medicine-facility pairs are currently within optimal or surplus coverage.'}
            </p>
          </div>
          <div style={{ padding: '0.85rem', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
            <div className="metric-label" style={{ marginBottom: '0.35rem' }}>Methodology &amp; Limitations</div>
            <p style={{ margin: 0, color: 'var(--color-text-secondary)' }}>
              Metrics reflect current in-memory facility inventory and simulated demand baselines; no external ERP or live supplier feeds are connected.
            </p>
          </div>
        </div>

        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {filtered.map((item) => (
            <Badge key={item.id} variant={item.status === 'Critical' ? 'coral' : item.status === 'Low' ? 'lime' : 'mint'}>
              {item.medicineName} ({item.facilityName}): {item.availableQty}
            </Badge>
          ))}
        </div>
      </Card>
    </div>
  );
}
