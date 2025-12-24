/*
  # Create GHL Calendars Table

  1. New Tables
    - `ghl_calendars`
      - Stores GoHighLevel calendars
*/

-- Create ghl_calendars table
CREATE TABLE IF NOT EXISTS ghl_calendars (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ghl_id text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  location_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  last_synced_at timestamptz
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_calendars_ghl_id ON ghl_calendars(ghl_id);
CREATE INDEX IF NOT EXISTS idx_ghl_calendars_location_id ON ghl_calendars(location_id);

-- Enable RLS
ALTER TABLE ghl_calendars ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_calendars" ON ghl_calendars;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_calendars" ON ghl_calendars;
DROP POLICY IF EXISTS "Allow anonymous update ghl_calendars" ON ghl_calendars;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_calendars" ON ghl_calendars;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_calendars" ON ghl_calendars;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_calendars"
  ON ghl_calendars
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_calendars"
  ON ghl_calendars
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_calendars"
  ON ghl_calendars
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_calendars"
  ON ghl_calendars
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_calendars"
  ON ghl_calendars
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_calendars_updated_at
  BEFORE UPDATE ON ghl_calendars
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

