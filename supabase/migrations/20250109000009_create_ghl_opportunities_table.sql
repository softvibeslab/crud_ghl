/*
  # Create GHL Opportunities Table

  1. New Tables
    - `ghl_opportunities`
      - Stores GoHighLevel sales opportunities
      - Foreign keys to ghl_contacts, ghl_pipelines, ghl_pipeline_stages, ghl_users
*/

-- Create ghl_opportunities table
CREATE TABLE IF NOT EXISTS ghl_opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ghl_id text UNIQUE NOT NULL,
  name text NOT NULL,
  contact_id uuid REFERENCES ghl_contacts(id) ON DELETE SET NULL,
  pipeline_id uuid REFERENCES ghl_pipelines(id) ON DELETE SET NULL,
  pipeline_stage_id uuid REFERENCES ghl_pipeline_stages(id) ON DELETE SET NULL,
  monetary_value numeric(12, 2),
  status text,
  assigned_to uuid REFERENCES ghl_users(id) ON DELETE SET NULL,
  source text,
  location_id text NOT NULL,
  date_added timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  last_synced_at timestamptz
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_opportunities_ghl_id ON ghl_opportunities(ghl_id);
CREATE INDEX IF NOT EXISTS idx_ghl_opportunities_contact_id ON ghl_opportunities(contact_id);
CREATE INDEX IF NOT EXISTS idx_ghl_opportunities_pipeline_id ON ghl_opportunities(pipeline_id);
CREATE INDEX IF NOT EXISTS idx_ghl_opportunities_pipeline_stage_id ON ghl_opportunities(pipeline_stage_id);
CREATE INDEX IF NOT EXISTS idx_ghl_opportunities_assigned_to ON ghl_opportunities(assigned_to);
CREATE INDEX IF NOT EXISTS idx_ghl_opportunities_status ON ghl_opportunities(status);
CREATE INDEX IF NOT EXISTS idx_ghl_opportunities_location_id ON ghl_opportunities(location_id);

-- Enable RLS
ALTER TABLE ghl_opportunities ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_opportunities" ON ghl_opportunities;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_opportunities" ON ghl_opportunities;
DROP POLICY IF EXISTS "Allow anonymous update ghl_opportunities" ON ghl_opportunities;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_opportunities" ON ghl_opportunities;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_opportunities" ON ghl_opportunities;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_opportunities"
  ON ghl_opportunities
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_opportunities"
  ON ghl_opportunities
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_opportunities"
  ON ghl_opportunities
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_opportunities"
  ON ghl_opportunities
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_opportunities"
  ON ghl_opportunities
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_opportunities_updated_at
  BEFORE UPDATE ON ghl_opportunities
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

