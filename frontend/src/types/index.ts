export type FacilityType =
  | 'Government Hospital'
  | 'Private Hospital'
  | 'Community Health Centre'
  | 'Primary Health Centre'
  | 'District Medical Store'
  | 'Central Medical Warehouse';

export type FacilityHealthStatus = 'Healthy' | 'Attention' | 'Critical';

export interface FacilityRecord {
  id: string;
  name: string;
  type: FacilityType;
  city: string;
  address: string;
  lat: number;
  lng: number;
  contact: string;
  storageCapacity: number;
  medicinesTracked: number;
  healthStatus: FacilityHealthStatus;
  lastSync: string;
  active: boolean;
  availabilityPct: number;
  shortageCount: number;
  expiryRiskCount: number;
  pendingTransfers: number;
  recentActivity: string[];
}

export type StockStatus = 'Optimal' | 'Low' | 'Critical' | 'Surplus';
export type BatchStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Depleted';

export interface MedicineInventoryItem {
  id: string;
  medicineId: string;
  medicineName: string;
  genericName: string;
  strength: string;
  dosageForm: string;
  category: string;
  facilityId: string;
  facilityName: string;
  availableQty: number;
  reservedQty: number;
  minThreshold: number;
  avgDailyConsumption: number;
  daysRemaining: number;
  status: StockStatus;
}

export interface BatchRecord {
  batchId: string;
  medicineId: string;
  medicineName: string;
  facilityId: string;
  facilityName: string;
  quantity: number;
  mfgDate: string;
  expiryDate: string;
  supplier: string;
  storageReq: string;
  status: BatchStatus;
}

export interface StockLedgerEntry {
  id: string;
  timestamp: string;
  medicineId: string;
  facilityId: string;
  batchId: string;
  action: 'Incoming' | 'Consumption' | 'Reserve' | 'Release' | 'Adjustment';
  delta: number;
  note: string;
}

export interface HealthStatus {
  status: string;
  service: string;
  environment: string;
}

export interface MedicineBatch {
  id: string;
  facilityId: string;
  medicineName: string;
  batchNumber: string;
  quantity: number;
  unit: string;
  expiryDate: string;
}

export interface ShortageForecast {
  medicineName: string;
  facilityId: string;
  daysUntilStockout: number;
  riskLevel: 'Low' | 'Moderate' | 'Critical';
}

export interface RedistributionMatch {
  id: string;
  sourceFacilityId: string;
  targetFacilityId: string;
  medicineName: string;
  recommendedQuantity: number;
  status: 'Pending' | 'Approved' | 'Dispatched';
}
