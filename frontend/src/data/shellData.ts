export interface SearchableItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'Medicine' | 'Facility' | 'Batch' | 'Transfer';
  route: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  category: 'Stockout' | 'Expiry' | 'Transfer' | 'Procurement';
  timestamp: string;
  read: boolean;
  route: string;
}

export const SEARCH_INDEX: SearchableItem[] = [
  { id: 'MED-001', title: 'Amoxicillin 500mg Capsules', subtitle: 'Antibiotic • Essential List', category: 'Medicine', route: '/inventory' },
  { id: 'MED-002', title: 'Insulin Glargine 100U/mL', subtitle: 'Cold Chain • Critical', category: 'Medicine', route: '/inventory' },
  { id: 'FAC-101', title: 'Metro General Hospital', subtitle: 'Regional Hub • North District', category: 'Facility', route: '/facilities' },
  { id: 'FAC-104', title: 'St. Jude Community Clinic', subtitle: 'Clinic • East District', category: 'Facility', route: '/facilities' },
  { id: 'BAT-8842', title: 'Batch #BAT-8842 (Ceftriaxone 1g)', subtitle: 'Expires in 24 days • Metro General', category: 'Batch', route: '/batches' },
  { id: 'TRF-2091', title: 'Transfer #TRF-2091', subtitle: 'Metro General → St. Jude Clinic', category: 'Transfer', route: '/transfers' },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Critical Stockout Prediction',
    message: 'Insulin Glargine projected to stock out in 4 days at St. Jude Clinic.',
    category: 'Stockout',
    timestamp: '10m ago',
    read: false,
    route: '/stockout-intelligence',
  },
  {
    id: 'notif-2',
    title: 'Upcoming Expiry Alert',
    message: 'Batch #BAT-8842 (Ceftriaxone 1g) expires in 24 days at Metro General.',
    category: 'Expiry',
    timestamp: '35m ago',
    read: false,
    route: '/expiry-intelligence',
  },
  {
    id: 'notif-3',
    title: 'Pending Transfer Approval',
    message: 'Transfer #TRF-2091 awaiting sign-off for 120 units of Amoxicillin.',
    category: 'Transfer',
    timestamp: '2h ago',
    read: false,
    route: '/transfers',
  },
  {
    id: 'notif-4',
    title: 'Procurement Recommendation',
    message: 'Reorder 450 units of Saline 0.9% IV Bags for Regional Hub.',
    category: 'Procurement',
    timestamp: '5h ago',
    read: true,
    route: '/procurement',
  },
];
