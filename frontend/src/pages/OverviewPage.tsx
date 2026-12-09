import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { AttentionAndActivity } from '../components/dashboard/AttentionAndActivity';
import { DemandForecastChart } from '../components/dashboard/DemandForecastChart';
import { KpiGrid } from '../components/dashboard/KpiGrid';
import { NetworkHealthCard } from '../components/dashboard/NetworkHealthCard';
import { NetworkMap } from '../components/dashboard/NetworkMap';
import { RiskChartsRow } from '../components/dashboard/RiskChartsRow';
import { AiIndicator, Badge, Button, Select, Skeleton } from '../components/ui';
import { FACILITIES } from '../data/commandCenterData';

export function OverviewPage() {
  const [dateRange, setDateRange] = useState('30d');
  const [facilityFilter, setFacilityFilter] = useState('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSynced, setLastSynced] = useState('Just now');

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastSynced(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 450);
  };

  const todayFormatted = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Welcome & Controls Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.35rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
              Good afternoon, Administrator • {todayFormatted}
            </span>
            <Badge variant="mint">Network Operational</Badge>
            <AiIndicator label={`Synced ${lastSynced}`} />
          </div>
          <h1 className="page-title">Healthcare Supply Command Center</h1>
          <p style={{ margin: '0.25rem 0 0', color: 'var(--color-text-secondary)' }}>
            Real-time visibility. Predictive intelligence. Connected healthcare.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Select
            aria-label="Date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
          >
            <option value="14d">Last 14 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="60d">Last 60 Days</option>
          </Select>

          <Select
            aria-label="Filter by facility"
            value={facilityFilter}
            onChange={(e) => setFacilityFilter(e.target.value)}
          >
            <option value="all">All Facilities ({FACILITIES.length})</option>
            {FACILITIES.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </Select>

          <Button variant="secondary" onClick={handleRefresh} isLoading={isRefreshing}>
            <RefreshCw size={15} /> Refresh
          </Button>
        </div>
      </div>

      {isRefreshing ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Skeleton height="120px" />
          <Skeleton height="280px" />
        </div>
      ) : (
        <>
          <KpiGrid />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '1.25rem' }}>
            <NetworkHealthCard />
            <DemandForecastChart />
          </div>

          <RiskChartsRow />

          <AttentionAndActivity />

          <NetworkMap />
        </>
      )}
    </div>
  );
}
