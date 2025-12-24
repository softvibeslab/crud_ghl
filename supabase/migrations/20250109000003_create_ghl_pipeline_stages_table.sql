/*
  # Create GHL Pipeline Stages Table

  1. New Tables
    - `ghl_pipeline_stages`
      - Stores stages within each pipeline
      - Foreign key to ghl_pipelines
*/

-- Create ghl_pipeline_stages table
CREATE TABLE IF NOT EXISTS ghl_pipeline_stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ghl_id text UNIQUE NOT NULL,
  pipeline_id uuid NOT NULL REFERENCES ghl_pipelines(id) ON DELETE CASCADE,
  name text NOT NULL,
  stage_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  last_synced_at timestamptz
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_pipeline_stages_ghl_id ON ghl_pipeline_stages(ghl_id);
CREATE INDEX IF NOT EXISTS idx_ghl_pipeline_stages_pipeline_id ON ghl_pipeline_stages(pipeline_id);
CREATE INDEX IF NOT EXISTS idx_ghl_pipeline_stages_order ON ghl_pipeline_stages(pipeline_id, stage_order);

-- Enable RLS
ALTER TABLE ghl_pipeline_stages ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_pipeline_stages" ON ghl_pipeline_stages;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_pipeline_stages" ON ghl_pipeline_stages;
DROP POLICY IF EXISTS "Allow anonymous update ghl_pipeline_stages" ON ghl_pipeline_stages;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_pipeline_stages" ON ghl_pipeline_stages;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_pipeline_stages" ON ghl_pipeline_stages;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_pipeline_stages"
  ON ghl_pipeline_stages
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_pipeline_stages"
  ON ghl_pipeline_stages
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_pipeline_stages"
  ON ghl_pipeline_stages
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_pipeline_stages"
  ON ghl_pipeline_stages
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_pipeline_stages"
  ON ghl_pipeline_stages
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_pipeline_stages_updated_at
  BEFORE UPDATE ON ghl_pipeline_stages
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

