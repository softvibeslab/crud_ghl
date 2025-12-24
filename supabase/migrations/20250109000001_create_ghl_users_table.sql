/*
  # Create GHL Users Table

  1. New Tables
    - `ghl_users`
      - Stores GoHighLevel users synchronized from API
      - Links to internal users table via email or ghl_id

  2. Security
    - Enable RLS
    - Allow anonymous read (for sync operations)
    - Allow authenticated users full access
*/

-- Create ghl_users table
CREATE TABLE IF NOT EXISTS ghl_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ghl_id text UNIQUE NOT NULL,
  first_name text,
  last_name text,
  email text,
  phone text,
  extension text,
  role text,
  permissions jsonb,
  location_id text,
  company_id text,
  profile_photo text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  last_synced_at timestamptz
);

-- Create index on ghl_id for fast lookups
CREATE INDEX IF NOT EXISTS idx_ghl_users_ghl_id ON ghl_users(ghl_id);
CREATE INDEX IF NOT EXISTS idx_ghl_users_email ON ghl_users(email);
CREATE INDEX IF NOT EXISTS idx_ghl_users_location_id ON ghl_users(location_id);

-- Enable RLS
ALTER TABLE ghl_users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_users" ON ghl_users;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_users" ON ghl_users;
DROP POLICY IF EXISTS "Allow anonymous update ghl_users" ON ghl_users;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_users" ON ghl_users;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_users" ON ghl_users;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_users"
  ON ghl_users
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_users"
  ON ghl_users
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_users"
  ON ghl_users
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_users"
  ON ghl_users
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_users"
  ON ghl_users
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_users_updated_at
  BEFORE UPDATE ON ghl_users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

