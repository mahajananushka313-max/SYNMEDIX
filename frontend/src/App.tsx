import { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { Skeleton } from './components/ui';
import { BatchesPage } from './pages/BatchesPage';
import { ExpiryIntelligencePage } from './pages/ExpiryIntelligencePage';
import { FacilitiesPage } from './pages/FacilitiesPage';
import { ForecastingPage } from './pages/ForecastingPage';
import { IntelligenceCentrePage } from './pages/IntelligenceCentrePage';
import { InventoryPage } from './pages/InventoryPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OverviewPage } from './pages/OverviewPage';
import { ProcurementPage } from './pages/ProcurementPage';
import { RedistributionPage } from './pages/RedistributionPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import { StockoutIntelligencePage } from './pages/StockoutIntelligencePage';
import { TransfersPage } from './pages/TransfersPage';

function PageLoadingFallback() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <Skeleton width="240px" height="2rem" />
      <Skeleton width="100%" height="140px" />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Suspense fallback={<PageLoadingFallback />}>
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<OverviewPage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/batches" element={<BatchesPage />} />
            <Route path="/intelligence" element={<IntelligenceCentrePage />} />
            <Route path="/forecasting" element={<ForecastingPage />} />
            <Route path="/stockout-intelligence" element={<StockoutIntelligencePage />} />
            <Route path="/expiry-intelligence" element={<ExpiryIntelligencePage />} />
            <Route path="/redistribution" element={<RedistributionPage />} />
            <Route path="/procurement" element={<ProcurementPage />} />
            <Route path="/transfers" element={<TransfersPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
