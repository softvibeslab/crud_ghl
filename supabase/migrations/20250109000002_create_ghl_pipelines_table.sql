/*
  # Create GHL Pipelines Table

  1. New Tables
    - `ghl_pipelines`
      - Stores GoHighLevel sales pipelines
*/

-- Create ghl_pipelines table
CREATE TABLE IF NOT EXISTS ghl_pipelines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ghl_id text UNIQUE NOT NULL,
  name text NOT NULL,
  location_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  last_synced_at timestamptz
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_pipelines_ghl_id ON ghl_pipelines(ghl_id);
CREATE INDEX IF NOT EXISTS idx_ghl_pipelines_location_id ON ghl_pipelines(location_id);

-- Enable RLS
ALTER TABLE ghl_pipelines ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_pipelines" ON ghl_pipelines;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_pipelines" ON ghl_pipelines;
DROP POLICY IF EXISTS "Allow anonymous update ghl_pipelines" ON ghl_pipelines;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_pipelines" ON ghl_pipelines;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_pipelines" ON ghl_pipelines;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_pipelines"
  ON ghl_pipelines
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_pipelines"
  ON ghl_pipelines
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_pipelines"
  ON ghl_pipelines
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_pipelines"
  ON ghl_pipelines
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_pipelines"
  ON ghl_pipelines
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_pipelines_updated_at
  BEFORE UPDATE ON ghl_pipelines
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

