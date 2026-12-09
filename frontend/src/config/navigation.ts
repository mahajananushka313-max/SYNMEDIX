import type { LucideIcon } from 'lucide-react';
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  Boxes,
  Building2,
  CalendarClock,
  PackageCheck,
  Settings,
  ShoppingCart,
  Sparkles,
  Truck,
} from 'lucide-react';

export type UserRole =
  | 'System Administrator'
  | 'Hospital Administrator'
  | 'Inventory Manager'
  | 'Procurement Officer';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  section: string;
  roles?: UserRole[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: 'OVERVIEW',
    items: [{ to: '/dashboard', label: 'Command Center', icon: Activity, section: 'Overview' }],
  },
  {
    title: 'NETWORK MANAGEMENT',
    items: [
      { to: '/facilities', label: 'Healthcare Facilities', icon: Building2, section: 'Network Management' },
      { to: '/inventory', label: 'Medicine Inventory', icon: Boxes, section: 'Network Management' },
      { to: '/batches', label: 'Batch & Expiry Tracking', icon: CalendarClock, section: 'Network Management' },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      { to: '/intelligence', label: 'AI Decision Centre', icon: Sparkles, section: 'Intelligence' },
      { to: '/forecasting', label: 'Demand Forecasting', icon: Sparkles, section: 'Intelligence' },
      { to: '/stockout-intelligence', label: 'Stockout Intelligence', icon: AlertTriangle, section: 'Intelligence' },
      { to: '/expiry-intelligence', label: 'Expiry Intelligence', icon: PackageCheck, section: 'Intelligence' },
      { to: '/redistribution', label: 'Smart Redistribution', icon: ArrowLeftRight, section: 'Intelligence' },
      { to: '/procurement', label: 'Procurement Intelligence', icon: ShoppingCart, section: 'Intelligence' },
    ],
  },
  {
    title: 'OPERATIONS',
    items: [
      { to: '/transfers', label: 'Transfer Management', icon: Truck, section: 'Operations' },
      { to: '/reports', label: 'Reports & Analytics', icon: BarChart3, section: 'Operations' },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      {
        to: '/settings',
        label: 'Settings',
        icon: Settings,
        section: 'Administration',
        roles: ['System Administrator', 'Hospital Administrator'],
      },
    ],
  },
];

export const ALL_NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap((section) => section.items);
