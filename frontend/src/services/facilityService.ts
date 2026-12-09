import type { FacilityRecord } from '../types';

const INITIAL_FACILITIES: FacilityRecord[] = [
  {
    id: 'FAC-101',
    name: 'Metro General Hospital',
    type: 'Government Hospital',
    city: 'New York',
    address: '450 Lexington Ave, North District',
    lat: 40.758,
    lng: -73.9855,
    contact: '+1 (212) 555-0142',
    storageCapacity: 45000,
    medicinesTracked: 128,
    healthStatus: 'Healthy',
    lastSync: '4 mins ago',
    active: true,
    availabilityPct: 96,
    shortageCount: 1,
    expiryRiskCount: 2,
    pendingTransfers: 1,
    recentActivity: [
      'Approved transfer #TRF-2088 for Insulin Glargine',
      'Batch #BAT-8842 flagged in 30-day expiry watch',
    ],
  },
  {
    id: 'FAC-102',
    name: 'City General Hospital',
    type: 'Government Hospital',
    city: 'New York',
    address: '210 Queens Blvd, Central District',
    lat: 40.7306,
    lng: -73.9352,
    contact: '+1 (212) 555-0198',
    storageCapacity: 38000,
    medicinesTracked: 114,
    healthStatus: 'Critical',
    lastSync: '2 mins ago',
    active: true,
    availabilityPct: 68,
    shortageCount: 4,
    expiryRiskCount: 1,
    pendingTransfers: 2,
    recentActivity: [
      'AI flagged 4-day stockout risk for Amoxicillin 500mg',
      'Requested emergency redistribution from Central Medical Warehouse',
    ],
  },
  {
    id: 'FAC-103',
    name: 'Central Medical Warehouse',
    type: 'Central Medical Warehouse',
    city: 'New York',
    address: '880 Hudson Logistics Park, West District',
    lat: 40.7484,
    lng: -74.0048,
    contact: '+1 (212) 555-0110',
    storageCapacity: 120000,
    medicinesTracked: 142,
    healthStatus: 'Healthy',
    lastSync: '1 min ago',
    active: true,
    availabilityPct: 98,
    shortageCount: 0,
    expiryRiskCount: 3,
    pendingTransfers: 3,
    recentActivity: [
      'Generated surplus redistribution proposal for 240 units of Amoxicillin',
      'Received cold-chain shipment of Insulin Glargine',
    ],
  },
  {
    id: 'FAC-104',
    name: 'St. Jude Community Clinic',
    type: 'Community Health Centre',
    city: 'Brooklyn',
    address: '142 Bedford Ave, East District',
    lat: 40.7128,
    lng: -73.962,
    contact: '+1 (718) 555-0164',
    storageCapacity: 12000,
    medicinesTracked: 64,
    healthStatus: 'Attention',
    lastSync: '9 mins ago',
    active: true,
    availabilityPct: 81,
    shortageCount: 2,
    expiryRiskCount: 1,
    pendingTransfers: 1,
    recentActivity: [
      'Pending cold-chain transfer #TRF-2091 awaiting sign-off',
      'Updated daily consumption log for pediatric antibiotics',
    ],
  },
  {
    id: 'FAC-105',
    name: 'Harborview Private Medical',
    type: 'Private Hospital',
    city: 'Brooklyn',
    address: '75 Atlantic Ave, South District',
    lat: 40.6892,
    lng: -73.991,
    contact: '+1 (718) 555-0177',
    storageCapacity: 28000,
    medicinesTracked: 96,
    healthStatus: 'Healthy',
    lastSync: '6 mins ago',
    active: true,
    availabilityPct: 91,
    shortageCount: 1,
    expiryRiskCount: 0,
    pendingTransfers: 0,
    recentActivity: [
      'Consolidated reorder submitted for Saline 0.9% IV Bags',
    ],
  },
  {
    id: 'FAC-106',
    name: 'Eastside District Medical Store',
    type: 'District Medical Store',
    city: 'Queens',
    address: '512 Northern Blvd, East District',
    lat: 40.752,
    lng: -73.918,
    contact: '+1 (718) 555-0133',
    storageCapacity: 60000,
    medicinesTracked: 118,
    healthStatus: 'Attention',
    lastSync: '14 mins ago',
    active: true,
    availabilityPct: 84,
    shortageCount: 1,
    expiryRiskCount: 4,
    pendingTransfers: 2,
    recentActivity: [
      'Flagged 4 batches in 15-day expiry window for redistribution',
    ],
  },
];

let facilitiesStore: FacilityRecord[] = [...INITIAL_FACILITIES];

export const facilityService = {
  getAll(): FacilityRecord[] {
    return [...facilitiesStore];
  },

  create(input: Omit<FacilityRecord, 'id' | 'lastSync' | 'active' | 'availabilityPct' | 'shortageCount' | 'expiryRiskCount' | 'pendingTransfers' | 'recentActivity'>): FacilityRecord {
    const nextNum = 101 + facilitiesStore.length;
    const newFacility: FacilityRecord = {
      ...input,
      id: `FAC-${nextNum}`,
      lastSync: 'Just now',
      active: true,
      availabilityPct: 95,
      shortageCount: 0,
      expiryRiskCount: 0,
      pendingTransfers: 0,
      recentActivity: ['Facility onboarded to SYNMEDIX network'],
    };
    facilitiesStore = [newFacility, ...facilitiesStore];
    return newFacility;
  },

  update(id: string, updates: Partial<FacilityRecord>): FacilityRecord | null {
    let updated: FacilityRecord | null = null;
    facilitiesStore = facilitiesStore.map((f) => {
      if (f.id === id) {
        updated = { ...f, ...updates, lastSync: 'Just now' };
        return updated;
      }
      return f;
    });
    return updated;
  },

  deactivate(id: string): void {
    facilitiesStore = facilitiesStore.map((f) => (f.id === id ? { ...f, active: false } : f));
  },

  calculateDistanceKm(a: FacilityRecord, b: FacilityRecord): number {
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const sinLat = Math.sin(dLat / 2);
    const sinLng = Math.sin(dLng / 2);
    const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
  },

  exportCsv(records: FacilityRecord[]): string {
    const headers = ['ID', 'Name', 'Type', 'City', 'Address', 'Contact', 'Capacity', 'Medicines Tracked', 'Status', 'Active'];
    const rows = records.map((r) => [
      r.id,
      `"${r.name}"`,
      `"${r.type}"`,
      `"${r.city}"`,
      `"${r.address}"`,
      `"${r.contact}"`,
      r.storageCapacity,
      r.medicinesTracked,
      r.healthStatus,
      r.active ? 'Active' : 'Inactive',
    ]);
    return [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
  },
};
