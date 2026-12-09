-- SYNMEDIX — Core Healthcare Supply Chain Schema & Row Level Security
-- Phase 1: Persistent Multi-Organization Architecture

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Organizations
CREATE TABLE IF NOT EXISTS organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  org_type TEXT NOT NULL DEFAULT 'Healthcare Network',
  hq_location TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. Organization Members (RBAC)
CREATE TABLE IF NOT EXISTS organization_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('Super Admin', 'Organization Admin', 'Inventory Manager', 'Healthcare Analyst', 'Viewer')),
  assigned_facility_id UUID,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Pending', 'Suspended')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, user_id)
);

-- 3. Facilities
CREATE TABLE IF NOT EXISTS facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  facility_type TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  contact TEXT,
  storage_capacity INTEGER NOT NULL DEFAULT 10000 CHECK (storage_capacity > 0),
  health_status TEXT NOT NULL DEFAULT 'Healthy' CHECK (health_status IN ('Healthy', 'Attention', 'Critical')),
  active BOOLEAN NOT NULL DEFAULT true,
  last_sync_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, code)
);

-- 4. Medicines
CREATE TABLE IF NOT EXISTS medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  medicine_code TEXT NOT NULL,
  name TEXT NOT NULL,
  generic_name TEXT NOT NULL,
  category TEXT NOT NULL,
  manufacturer TEXT,
  unit_of_measure TEXT NOT NULL DEFAULT 'units',
  storage_requirements TEXT NOT NULL DEFAULT 'Room Temp',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, medicine_code)
);

-- 5. Suppliers
CREATE TABLE IF NOT EXISTS suppliers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  contact_email TEXT,
  lead_time_days INTEGER NOT NULL DEFAULT 5 CHECK (lead_time_days >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. Batches
CREATE TABLE IF NOT EXISTS batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  batch_number TEXT NOT NULL,
  medicine_id UUID NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
  supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,
  mfg_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  received_quantity INTEGER NOT NULL CHECK (received_quantity >= 0),
  available_quantity INTEGER NOT NULL CHECK (available_quantity >= 0),
  batch_status TEXT NOT NULL DEFAULT 'Active' CHECK (batch_status IN ('Active', 'Expiring Soon', 'Expired', 'Depleted', 'Recalled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, batch_number)
);

-- 7. Stock Ledger (Append-Only)
CREATE TABLE IF NOT EXISTS stock_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  medicine_id UUID NOT NULL REFERENCES medicines(id),
  batch_id UUID NOT NULL REFERENCES batches(id),
  facility_id UUID NOT NULL REFERENCES facilities(id),
  quantity INTEGER NOT NULL,
  movement_type TEXT NOT NULL CHECK (movement_type IN ('RECEIVED', 'ISSUED', 'TRANSFERRED', 'ADJUSTED', 'EXPIRED')),
  user_id UUID,
  reference_transaction TEXT,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. Transfer Proposals
CREATE TABLE IF NOT EXISTS transfer_proposals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  medicine_id UUID NOT NULL REFERENCES medicines(id),
  batch_id UUID REFERENCES batches(id),
  source_facility_id UUID NOT NULL REFERENCES facilities(id),
  dest_facility_id UUID NOT NULL REFERENCES facilities(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  status TEXT NOT NULL DEFAULT 'Pending approval' CHECK (status IN ('Draft', 'Pending approval', 'Approved', 'Rejected', 'In transit', 'Completed', 'Cancelled')),
  requested_by UUID,
  approved_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 9. Purchase Orders
CREATE TABLE IF NOT EXISTS purchase_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  facility_id UUID NOT NULL REFERENCES facilities(id),
  supplier_id UUID REFERENCES suppliers(id),
  status TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Approved', 'Rejected', 'Ordered', 'Received')),
  urgency TEXT NOT NULL DEFAULT 'Moderate' CHECK (urgency IN ('Critical', 'High', 'Moderate', 'Low')),
  created_by UUID,
  approved_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. Purchase Order Items
CREATE TABLE IF NOT EXISTS purchase_order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
  medicine_id UUID NOT NULL REFERENCES medicines(id),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_cost NUMERIC(12, 2)
);

-- 11. Organization Settings
CREATE TABLE IF NOT EXISTS organization_settings (
  organization_id UUID PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  critical_days_threshold INTEGER NOT NULL DEFAULT 5,
  high_days_threshold INTEGER NOT NULL DEFAULT 10,
  min_destination_shelf_life_days INTEGER NOT NULL DEFAULT 14,
  require_two_person_transfer_approval BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. User Preferences
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id UUID PRIMARY KEY,
  theme TEXT NOT NULL DEFAULT 'Light',
  density TEXT NOT NULL DEFAULT 'Comfortable',
  reduced_motion BOOLEAN NOT NULL DEFAULT false,
  default_landing_page TEXT NOT NULL DEFAULT '/dashboard',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 13. Notification Preferences
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'Immediate',
  quiet_hours_start TIME,
  quiet_hours_end TIME,
  enabled_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (organization_id, user_id)
);

-- 14. Audit Logs (Append-Only)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID,
  user_identity TEXT NOT NULL,
  action TEXT NOT NULL,
  affected_resource TEXT NOT NULL,
  previous_value TEXT,
  updated_value TEXT,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Recorded',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. AI Configuration
CREATE TABLE IF NOT EXISTS ai_configuration (
  organization_id UUID PRIMARY KEY REFERENCES organizations(id) ON DELETE CASCADE,
  primary_model TEXT NOT NULL DEFAULT 'RandomForestRegressor',
  forecast_horizon_days INTEGER NOT NULL DEFAULT 30,
  demand_sensitivity TEXT NOT NULL DEFAULT 'Balanced',
  show_confidence BOOLEAN NOT NULL DEFAULT true,
  require_human_approval BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_facilities_org ON facilities(organization_id);
CREATE INDEX IF NOT EXISTS idx_batches_expiry ON batches(organization_id, expiry_date);
CREATE INDEX IF NOT EXISTS idx_ledger_org_created ON stock_ledger(organization_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_org_created ON audit_logs(organization_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE transfer_proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE organization_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_configuration ENABLE ROW LEVEL SECURITY;

-- Example RLS Policy: Organization Isolation
CREATE POLICY org_isolation_facilities ON facilities
  FOR ALL USING (
    organization_id IN (
      SELECT organization_id FROM organization_members WHERE user_id = auth.uid()
    )
  );
