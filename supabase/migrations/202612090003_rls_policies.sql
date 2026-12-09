-- SYNMEDIX — Phase 3: Comprehensive Row Level Security (RLS) Policies
-- Preserves existing org_isolation_facilities policy and adds tenant isolation across all remaining tables.

CREATE OR REPLACE FUNCTION public.user_in_org(p_org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.organization_members
    WHERE user_id = auth.uid()
      AND organization_id = p_org_id
      AND status = 'Active'
  );
$$;

REVOKE ALL ON FUNCTION public.user_in_org(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_in_org(UUID) TO authenticated, service_role;

-- 1. organizations (read-only for active members)
CREATE POLICY org_select_organizations ON public.organizations
  FOR SELECT USING (public.user_in_org(id));

-- 2. organization_members (read own org; no client self-elevation)
CREATE POLICY org_select_members ON public.organization_members
  FOR SELECT USING (public.user_in_org(organization_id));

-- 3. medicines
CREATE POLICY org_isolation_medicines ON public.medicines
  FOR ALL USING (public.user_in_org(organization_id))
  WITH CHECK (public.user_in_org(organization_id));

-- 4. suppliers
CREATE POLICY org_isolation_suppliers ON public.suppliers
  FOR ALL USING (public.user_in_org(organization_id))
  WITH CHECK (public.user_in_org(organization_id));

-- 5. batches
CREATE POLICY org_isolation_batches ON public.batches
  FOR ALL USING (public.user_in_org(organization_id))
  WITH CHECK (public.user_in_org(organization_id));

-- 6. stock_ledger (append-only: SELECT + INSERT only)
CREATE POLICY org_select_stock_ledger ON public.stock_ledger
  FOR SELECT USING (public.user_in_org(organization_id));
CREATE POLICY org_insert_stock_ledger ON public.stock_ledger
  FOR INSERT WITH CHECK (public.user_in_org(organization_id));

-- 7. transfer_proposals
CREATE POLICY org_isolation_transfers ON public.transfer_proposals
  FOR ALL USING (public.user_in_org(organization_id))
  WITH CHECK (public.user_in_org(organization_id));

-- 8. purchase_orders
CREATE POLICY org_isolation_purchase_orders ON public.purchase_orders
  FOR ALL USING (public.user_in_org(organization_id))
  WITH CHECK (public.user_in_org(organization_id));

-- 9. purchase_order_items (child table scoped via parent purchase_orders)
CREATE POLICY org_isolation_purchase_order_items ON public.purchase_order_items
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.purchase_orders po
      WHERE po.id = purchase_order_id AND public.user_in_org(po.organization_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.purchase_orders po
      WHERE po.id = purchase_order_id AND public.user_in_org(po.organization_id)
    )
  );

-- 10. organization_settings
CREATE POLICY org_isolation_settings ON public.organization_settings
  FOR ALL USING (public.user_in_org(organization_id))
  WITH CHECK (public.user_in_org(organization_id));

-- 11. ai_configuration
CREATE POLICY org_isolation_ai_config ON public.ai_configuration
  FOR ALL USING (public.user_in_org(organization_id))
  WITH CHECK (public.user_in_org(organization_id));

-- 12. user_preferences (user-scoped)
CREATE POLICY user_isolation_preferences ON public.user_preferences
  FOR ALL USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 13. notification_preferences (user + org scoped)
CREATE POLICY user_org_isolation_notifications ON public.notification_preferences
  FOR ALL USING (user_id = auth.uid() AND public.user_in_org(organization_id))
  WITH CHECK (user_id = auth.uid() AND public.user_in_org(organization_id));

-- 14. audit_logs (append-only: SELECT + INSERT only)
CREATE POLICY org_select_audit_logs ON public.audit_logs
  FOR SELECT USING (public.user_in_org(organization_id));
CREATE POLICY org_insert_audit_logs ON public.audit_logs
  FOR INSERT WITH CHECK (public.user_in_org(organization_id));
