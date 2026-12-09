export interface FacilityNode {
  id: string;
  name: string;
  type: 'Regional Hub' | 'Hospital' | 'Clinic';
  region: string;
  lat: number;
  lng: number;
  status: 'Healthy' | 'Attention' | 'Critical';
  readinessScore: number;
  availabilityPct: number;
  activeAlerts: number;
}

export interface DemandPoint {
  day: string;
  historical: number | null;
  predicted: number | null;
  lowerBound: number | null;
  upperBound: number | null;
}

export interface PriorityActionItem {
  id: string;
  severity: 'Critical' | 'Warning' | 'Opportunity';
  title: string;
  medicine: string;
  facility: string;
  metricLabel: string;
  recommendation: string;
  route: string;
}

export interface NetworkActivityItem {
  id: string;
  type: 'inventory' | 'prediction' | 'proposal' | 'approval' | 'procurement' | 'expiry';
  facility: string;
  timestamp: string;
  description: string;
  status: 'Completed' | 'Alert' | 'Pending' | 'AI';
}

export const FACILITIES: FacilityNode[] = [
  {
    id: 'FAC-101',
    name: 'Metro General Hospital',
    type: 'Regional Hub',
    region: 'North District',
    lat: 40.758,
    lng: -73.9855,
    status: 'Healthy',
    readinessScore: 94,
    availabilityPct: 96,
    activeAlerts: 1,
  },
  {
    id: 'FAC-102',
    name: 'City General Hospital',
    type: 'Hospital',
    region: 'Central District',
    lat: 40.7306,
    lng: -73.9352,
    status: 'Critical',
    readinessScore: 61,
    availabilityPct: 68,
    activeAlerts: 4,
  },
  {
    id: 'FAC-103',
    name: 'Central Medical Facility',
    type: 'Regional Hub',
    region: 'West District',
    lat: 40.7484,
    lng: -74.0048,
    status: 'Healthy',
    readinessScore: 92,
    availabilityPct: 95,
    activeAlerts: 0,
  },
  {
    id: 'FAC-104',
    name: 'St. Jude Community Clinic',
    type: 'Clinic',
    region: 'East District',
    lat: 40.7128,
    lng: -73.962,
    status: 'Attention',
    readinessScore: 76,
    availabilityPct: 81,
    activeAlerts: 2,
  },
  {
    id: 'FAC-105',
    name: 'Harborview Trauma Center',
    type: 'Hospital',
    region: 'South District',
    lat: 40.6892,
    lng: -73.991,
    status: 'Healthy',
    readinessScore: 89,
    availabilityPct: 91,
    activeAlerts: 1,
  },
];

export const MEDICINES = [
  'Amoxicillin 500mg',
  'Insulin Glargine 100U/mL',
  'Ceftriaxone 1g Vial',
  'Saline 0.9% IV Bag',
];

export const DEMAND_SERIES_BY_MEDICINE: Record<string, DemandPoint[]> = {
  'Amoxicillin 500mg': [
    { day: 'D-12', historical: 410, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-9', historical: 435, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-6', historical: 460, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-3', historical: 490, predicted: null, lowerBound: null, upperBound: null },
    { day: 'Today', historical: 515, predicted: 515, lowerBound: 495, upperBound: 535 },
    { day: 'D+3', historical: null, predicted: 545, lowerBound: 515, upperBound: 575 },
    { day: 'D+6', historical: null, predicted: 580, lowerBound: 540, upperBound: 620 },
    { day: 'D+9', historical: null, predicted: 610, lowerBound: 560, upperBound: 660 },
    { day: 'D+12', historical: null, predicted: 595, lowerBound: 545, upperBound: 645 },
  ],
  'Insulin Glargine 100U/mL': [
    { day: 'D-12', historical: 180, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-9', historical: 192, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-6', historical: 188, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-3', historical: 205, predicted: null, lowerBound: null, upperBound: null },
    { day: 'Today', historical: 214, predicted: 214, lowerBound: 202, upperBound: 226 },
    { day: 'D+3', historical: null, predicted: 228, lowerBound: 210, upperBound: 246 },
    { day: 'D+6', historical: null, predicted: 240, lowerBound: 218, upperBound: 262 },
    { day: 'D+9', historical: null, predicted: 248, lowerBound: 222, upperBound: 274 },
    { day: 'D+12', historical: null, predicted: 255, lowerBound: 226, upperBound: 284 },
  ],
  'Ceftriaxone 1g Vial': [
    { day: 'D-12', historical: 260, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-9', historical: 255, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-6', historical: 272, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-3', historical: 280, predicted: null, lowerBound: null, upperBound: null },
    { day: 'Today', historical: 290, predicted: 290, lowerBound: 275, upperBound: 305 },
    { day: 'D+3', historical: null, predicted: 302, lowerBound: 282, upperBound: 322 },
    { day: 'D+6', historical: null, predicted: 315, lowerBound: 290, upperBound: 340 },
    { day: 'D+9', historical: null, predicted: 308, lowerBound: 280, upperBound: 336 },
    { day: 'D+12', historical: null, predicted: 318, lowerBound: 288, upperBound: 348 },
  ],
  'Saline 0.9% IV Bag': [
    { day: 'D-12', historical: 920, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-9', historical: 940, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-6', historical: 965, predicted: null, lowerBound: null, upperBound: null },
    { day: 'D-3', historical: 990, predicted: null, lowerBound: null, upperBound: null },
    { day: 'Today', historical: 1010, predicted: 1010, lowerBound: 970, upperBound: 1050 },
    { day: 'D+3', historical: null, predicted: 1045, lowerBound: 995, upperBound: 1095 },
    { day: 'D+6', historical: null, predicted: 1080, lowerBound: 1020, upperBound: 1140 },
    { day: 'D+9', historical: null, predicted: 1065, lowerBound: 1005, upperBound: 1125 },
    { day: 'D+12', historical: null, predicted: 1090, lowerBound: 1025, upperBound: 1155 },
  ],
};

export const SHORTAGE_RISK_DISTRIBUTION = [
  { level: 'Critical', count: 6, color: '#FF806B' },
  { level: 'High', count: 14, color: '#FFA94D' },
  { level: 'Moderate', count: 28, color: '#8C7CFF' },
  { level: 'Low', count: 94, color: '#72F1D3' },
];

// Non-overlapping expiry buckets (each batch counted once)
export const EXPIRY_RISK_BUCKETS = [
  { window: '0–7 Days', batches: 4, valueUsd: 12400 },
  { window: '8–15 Days', batches: 9, valueUsd: 24800 },
  { window: '16–30 Days', batches: 16, valueUsd: 41200 },
  { window: '31–60 Days', batches: 27, valueUsd: 63500 },
];

export const PRIORITY_ACTIONS: PriorityActionItem[] = [
  {
    id: 'act-1',
    severity: 'Critical',
    title: 'Critical shortage predicted',
    medicine: 'Amoxicillin 500mg',
    facility: 'City General Hospital',
    metricLabel: 'Estimated stockout: 4 days',
    recommendation: 'Review redistribution from Central Medical Facility.',
    route: '/redistribution',
  },
  {
    id: 'act-2',
    severity: 'Warning',
    title: 'Batch approaching expiry',
    medicine: 'Ceftriaxone 1g Vial (Batch #BAT-8842)',
    facility: 'Metro General Hospital',
    metricLabel: 'Expires in 24 days • 180 units',
    recommendation: 'Reallocate surplus units to high-consumption clinics.',
    route: '/expiry-intelligence',
  },
  {
    id: 'act-3',
    severity: 'Opportunity',
    title: 'Transfer approval pending',
    medicine: 'Insulin Glargine 100U/mL',
    facility: 'St. Jude Community Clinic',
    metricLabel: '120 units awaiting sign-off',
    recommendation: 'Approve cold-chain transfer #TRF-2091.',
    route: '/transfers',
  },
];

export const LIVE_ACTIVITY: NetworkActivityItem[] = [
  {
    id: 'ev-1',
    type: 'prediction',
    facility: 'City General Hospital',
    timestamp: '4m ago',
    description: 'AI model flagged 4-day stockout risk for Amoxicillin 500mg.',
    status: 'Alert',
  },
  {
    id: 'ev-2',
    type: 'proposal',
    facility: 'Central Medical Facility',
    timestamp: '18m ago',
    description: 'Generated redistribution proposal for 240 units to City General.',
    status: 'AI',
  },
  {
    id: 'ev-3',
    type: 'approval',
    facility: 'Metro General Hospital',
    timestamp: '42m ago',
    description: 'Approved cold-chain transfer #TRF-2088 (Insulin Glargine).',
    status: 'Completed',
  },
  {
    id: 'ev-4',
    type: 'expiry',
    facility: 'Metro General Hospital',
    timestamp: '1h ago',
    description: 'Batch #BAT-8842 entered 30-day expiry watch window.',
    status: 'Alert',
  },
  {
    id: 'ev-5',
    type: 'procurement',
    facility: 'Harborview Trauma Center',
    timestamp: '2h ago',
    description: 'Recommended consolidated reorder for Saline 0.9% IV Bags.',
    status: 'Pending',
  },
];
