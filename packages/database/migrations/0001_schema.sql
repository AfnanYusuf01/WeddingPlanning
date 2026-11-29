-- ============================================================================
-- Adans Organizer — Modular 10-Table PostgreSQL Schema & Row-Level Security
-- Domains:
--   1. Commerce & Entitlement (profiles, products, orders, order_items, entitlements)
--   2. Invitation Core (invitations, guests, rsvps)
--   3. Telemetry (visit_logs)
--   4. Planner Persistence (budget_items)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- Shared Trigger Functions
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ============================================================================
-- DOMAIN 1: COMMERCE & ENTITLEMENT
-- ============================================================================

-- 1. Profiles (synchronized with auth.users via trigger)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Products (universal catalog: template, digital_product, feature_upgrade, service, bundle)
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('template', 'digital_product', 'feature_upgrade', 'service', 'bundle')),
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL CHECK (price >= 0),
  thumbnail_url TEXT,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_type_public
  ON public.products (type, is_public, is_active);

CREATE TRIGGER trg_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. Orders (Midtrans transaction header + idempotency key)
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  midtrans_order_id TEXT UNIQUE NOT NULL,
  snap_token TEXT,
  total_amount INTEGER NOT NULL CHECK (total_amount >= 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'failed', 'expired', 'refunded')),
  checkout_context JSONB NOT NULL DEFAULT '{}'::jsonb,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user_status
  ON public.orders (user_id, status);

-- 4. Order Items (line-item price and product snapshot)
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  unit_price INTEGER NOT NULL CHECK (unit_price >= 0),
  product_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_order_items_order
  ON public.order_items (order_id);

-- ============================================================================
-- DOMAIN 2: INVITATION CORE
-- ============================================================================

-- 5. Invitations (draft-first; subdomain & expires_at remain nullable until activation)
CREATE TABLE public.invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  template_slug TEXT NOT NULL,
  subdomain TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'expired')),
  expires_at TIMESTAMPTZ,
  schema_version INTEGER NOT NULL DEFAULT 1,
  content_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  active_sections JSONB NOT NULL DEFAULT '{"cover":true,"quote":true,"couple":true,"events":true,"gallery":true,"gifts":true,"rsvp":true}'::jsonb,
  features JSONB NOT NULL DEFAULT '{"remove_watermark":false}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT invitations_active_requires_subdomain CHECK (status = 'draft' OR subdomain IS NOT NULL)
);

-- Enforce case-insensitive uniqueness only once a subdomain is claimed (drafts keep subdomain = NULL)
CREATE UNIQUE INDEX idx_invitations_subdomain_unique
  ON public.invitations (LOWER(subdomain))
  WHERE subdomain IS NOT NULL;

CREATE INDEX idx_invitations_user
  ON public.invitations (user_id);

CREATE TRIGGER trg_invitations_updated_at
  BEFORE UPDATE ON public.invitations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 6. Entitlements (granted access for Add-ons, scoped to user and optionally invitation)
CREATE TABLE public.entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id),
  invitation_id UUID REFERENCES public.invitations(id) ON DELETE SET NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked', 'consumed')),
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_entitlements_user
  ON public.entitlements (user_id, status);

-- 7. Guests (invitee registry with denormalized visit counter)
CREATE TABLE public.guests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug_name TEXT NOT NULL,
  phone_number TEXT,
  visit_count INTEGER NOT NULL DEFAULT 0 CHECK (visit_count >= 0),
  last_visited_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (invitation_id, slug_name)
);

CREATE INDEX idx_guests_invitation
  ON public.guests (invitation_id);

-- 8. RSVPs (open attendance confirmation + celebratory message with moderation flag)
CREATE TABLE public.rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_name TEXT NOT NULL,
  attendance TEXT NOT NULL CHECK (attendance IN ('hadir', 'tidak_hadir', 'ragu')),
  pax INTEGER NOT NULL DEFAULT 1 CHECK (pax >= 0 AND pax <= 20),
  message TEXT,
  is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_rsvps_invitation_visible
  ON public.rsvps (invitation_id, is_hidden, created_at DESC);

-- ============================================================================
-- DOMAIN 3: TELEMETRY
-- ============================================================================

-- 9. Visit Logs (append-only raw visit tracking)
CREATE TABLE public.visit_logs (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  invitation_id UUID NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  guest_id UUID REFERENCES public.guests(id) ON DELETE SET NULL,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  device_type TEXT CHECK (device_type IS NULL OR device_type IN ('mobile', 'desktop', 'tablet')),
  user_agent TEXT
);

CREATE INDEX idx_visit_logs_invitation_time
  ON public.visit_logs (invitation_id, visited_at DESC);

-- ============================================================================
-- DOMAIN 4: PLANNER PERSISTENCE
-- ============================================================================

-- 10. Budget Items (persisted Wedding Budget Planner rows per user)
CREATE TABLE public.budget_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  item_name TEXT NOT NULL,
  estimated_amount INTEGER NOT NULL DEFAULT 0 CHECK (estimated_amount >= 0),
  actual_amount INTEGER NOT NULL DEFAULT 0 CHECK (actual_amount >= 0),
  status TEXT NOT NULL DEFAULT 'belum' CHECK (status IN ('belum', 'dp', 'lunas')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_budget_items_user
  ON public.budget_items (user_id, created_at);

CREATE TRIGGER trg_budget_items_updated_at
  BEFORE UPDATE ON public.budget_items
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ============================================================================
-- AUTH PROFILE SYNC & ROLE HELPERS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', NEW.raw_user_meta_data ->> 'name'),
    'user'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budget_items ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY profiles_admin_all
  ON public.profiles FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY profiles_select_own
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY profiles_update_own
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = 'user');

-- Products
CREATE POLICY products_admin_all
  ON public.products FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY products_public_read
  ON public.products FOR SELECT
  USING (
    is_active = TRUE
    AND (
      is_public = TRUE
      OR (
        auth.uid() IS NOT NULL
        AND (metadata -> 'assigned_user_ids') ? (auth.uid()::text)
      )
    )
  );

-- Orders
CREATE POLICY orders_admin_all
  ON public.orders FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY orders_select_own
  ON public.orders FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY orders_insert_own
  ON public.orders FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Order Items
CREATE POLICY order_items_admin_all
  ON public.order_items FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY order_items_select_own
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id = order_id
        AND o.user_id = auth.uid()
    )
  );

-- Invitations
CREATE POLICY invitations_admin_all
  ON public.invitations FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY invitations_owner_all
  ON public.invitations FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY invitations_public_read
  ON public.invitations FOR SELECT
  USING (status IN ('active', 'expired'));

-- Entitlements
CREATE POLICY entitlements_admin_all
  ON public.entitlements FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY entitlements_select_own
  ON public.entitlements FOR SELECT
  USING (user_id = auth.uid());

-- Guests
CREATE POLICY guests_admin_all
  ON public.guests FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY guests_owner_all
  ON public.guests FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = invitation_id
        AND i.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = invitation_id
        AND i.user_id = auth.uid()
    )
  );

-- RSVPs
CREATE POLICY rsvps_admin_all
  ON public.rsvps FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY rsvps_owner_all
  ON public.rsvps FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = invitation_id
        AND i.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = invitation_id
        AND i.user_id = auth.uid()
    )
  );

CREATE POLICY rsvps_public_read_visible
  ON public.rsvps FOR SELECT
  USING (
    is_hidden = FALSE
    AND EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = invitation_id
        AND i.status = 'active'
    )
  );

CREATE POLICY rsvps_public_insert_active
  ON public.rsvps FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = invitation_id
        AND i.status = 'active'
        AND (i.expires_at IS NULL OR i.expires_at > NOW())
    )
  );

-- Visit Logs
CREATE POLICY visit_logs_admin_all
  ON public.visit_logs FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY visit_logs_owner_select
  ON public.visit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = invitation_id
        AND i.user_id = auth.uid()
    )
  );

CREATE POLICY visit_logs_public_insert_active
  ON public.visit_logs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.invitations i
      WHERE i.id = invitation_id
        AND i.status = 'active'
    )
  );

-- Budget Items
CREATE POLICY budget_items_admin_all
  ON public.budget_items FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY budget_items_owner_all
  ON public.budget_items FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());
