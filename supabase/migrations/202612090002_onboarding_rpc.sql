-- SYNMEDIX — Atomic Organization Onboarding RPC
-- Ensures organization, initial Organization Admin membership, settings, and AI config are created atomically.

CREATE OR REPLACE FUNCTION public.onboard_organization(
  p_user_id UUID,
  p_email TEXT,
  p_full_name TEXT,
  p_org_name TEXT,
  p_org_type TEXT,
  p_hq_location TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_org_id UUID;
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.organization_members
    WHERE user_id = p_user_id AND status = 'Active'
  ) THEN
    RAISE EXCEPTION 'User already belongs to an active organization.';
  END IF;

  INSERT INTO public.organizations (name, org_type, hq_location)
  VALUES (p_org_name, p_org_type, p_hq_location)
  RETURNING id INTO v_org_id;

  INSERT INTO public.organization_members (organization_id, user_id, email, full_name, role, status)
  VALUES (v_org_id, p_user_id, p_email, p_full_name, 'Organization Admin', 'Active');

  INSERT INTO public.organization_settings (organization_id)
  VALUES (v_org_id);

  INSERT INTO public.ai_configuration (organization_id)
  VALUES (v_org_id);

  RETURN jsonb_build_object(
    'organization_id', v_org_id,
    'role', 'Organization Admin'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.onboard_organization(UUID, TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.onboard_organization(UUID, TEXT, TEXT, TEXT, TEXT, TEXT) FROM anon;
REVOKE ALL ON FUNCTION public.onboard_organization(UUID, TEXT, TEXT, TEXT, TEXT, TEXT) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.onboard_organization(UUID, TEXT, TEXT, TEXT, TEXT, TEXT) TO service_role;
