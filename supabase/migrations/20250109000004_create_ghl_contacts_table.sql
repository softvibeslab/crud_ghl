/*
  # Create GHL Contacts Table

  1. New Tables
    - `ghl_contacts`
      - Stores GoHighLevel contacts/leads
      - Foreign key to ghl_users for assigned_to
*/

-- Create ghl_contacts table
CREATE TABLE IF NOT EXISTS ghl_contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ghl_id text UNIQUE NOT NULL,
  first_name text,
  last_name text,
  name text,
  email text,
  phone text,
  address1 text,
  city text,
  state text,
  country text,
  postal_code text,
  company_name text,
  website text,
  source text,
  date_of_birth date,
  dnd boolean DEFAULT false,
  location_id text NOT NULL,
  assigned_to uuid REFERENCES ghl_users(id) ON DELETE SET NULL,
  date_added timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  last_synced_at timestamptz
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_contacts_ghl_id ON ghl_contacts(ghl_id);
CREATE INDEX IF NOT EXISTS idx_ghl_contacts_email ON ghl_contacts(email);
CREATE INDEX IF NOT EXISTS idx_ghl_contacts_phone ON ghl_contacts(phone);
CREATE INDEX IF NOT EXISTS idx_ghl_contacts_location_id ON ghl_contacts(location_id);
CREATE INDEX IF NOT EXISTS idx_ghl_contacts_assigned_to ON ghl_contacts(assigned_to);
CREATE INDEX IF NOT EXISTS idx_ghl_contacts_name ON ghl_contacts(name);

-- Enable RLS
ALTER TABLE ghl_contacts ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_contacts" ON ghl_contacts;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_contacts" ON ghl_contacts;
DROP POLICY IF EXISTS "Allow anonymous update ghl_contacts" ON ghl_contacts;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_contacts" ON ghl_contacts;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_contacts" ON ghl_contacts;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_contacts"
  ON ghl_contacts
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_contacts"
  ON ghl_contacts
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_contacts"
  ON ghl_contacts
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_contacts"
  ON ghl_contacts
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_contacts"
  ON ghl_contacts
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_contacts_updated_at
  BEFORE UPDATE ON ghl_contacts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

