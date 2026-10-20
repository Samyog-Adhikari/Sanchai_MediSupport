-- Extensions
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "fuzzystrmatch";
CREATE EXTENSION IF NOT EXISTS "unaccent";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enums
CREATE TYPE review_status AS ENUM ('unreviewed', 'confirmed', 'edited', 'rejected');
CREATE TYPE prescription_status AS ENUM ('pending', 'processing', 'completed', 'failed');
CREATE TYPE match_status AS ENUM ('exact_match', 'strength_mismatch', 'form_mismatch', 'not_found');
CREATE TYPE verification_status AS ENUM ('draft', 'verified', 'archived');

-- Workspaces (Anonymous, device-backed)
CREATE TABLE IF NOT EXISTS workspaces (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prescriptions
CREATE TABLE IF NOT EXISTS prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  status prescription_status NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Prescription Pages
CREATE TABLE IF NOT EXISTS prescription_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  page_number INT NOT NULL DEFAULT 1,
  image_url TEXT NOT NULL,
  width INT,
  height INT
);

-- Prescription Items
CREATE TABLE IF NOT EXISTS prescription_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id UUID NOT NULL REFERENCES prescriptions(id) ON DELETE CASCADE,
  raw_text TEXT NOT NULL,
  medicine_name TEXT NOT NULL,
  generic_name TEXT,
  strength TEXT,
  dosage_form TEXT,
  frequency TEXT,
  duration TEXT,
  instructions TEXT,
  confidence_score NUMERIC(4,3) NOT NULL,
  review_status review_status NOT NULL DEFAULT 'unreviewed',
  bounding_box JSONB,
  crop_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Medicine Catalogue (Nepal DDA registered formulations + WHO essential list)
CREATE TABLE IF NOT EXISTS medicine_catalogue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_name TEXT NOT NULL,
  generic_name TEXT NOT NULL,
  strength TEXT,
  dosage_form TEXT,
  manufacturer TEXT,
  search_text TEXT GENERATED ALWAYS AS (
    lower(brand_name || ' ' || generic_name || ' ' || coalesce(strength, ''))
  ) STORED
);
CREATE INDEX IF NOT EXISTS idx_medicine_catalogue_search ON medicine_catalogue USING GIN (search_text gin_trgm_ops);

-- Home Inventory Items
CREATE TABLE IF NOT EXISTS inventory_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  generic_name TEXT,
  strength TEXT,
  dosage_form TEXT,
  quantity_remaining INT NOT NULL DEFAULT 0,
  expiry_date DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Medicine Matches
CREATE TABLE IF NOT EXISTS medicine_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_item_id UUID NOT NULL REFERENCES prescription_items(id) ON DELETE CASCADE,
  inventory_item_id UUID REFERENCES inventory_items(id) ON DELETE SET NULL,
  match_status match_status NOT NULL,
  explanation TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
