/*
  # Create GHL Contact Custom Fields Table

  1. New Tables
    - `ghl_contact_custom_fields`
      - Stores custom field values for contacts
      - Foreign key to ghl_contacts
*/

-- Create ghl_contact_custom_fields table
CREATE TABLE IF NOT EXISTS ghl_contact_custom_fields (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES ghl_contacts(id) ON DELETE CASCADE,
  field_id text NOT NULL,
  field_name text,
  field_value jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_contact_custom_fields_contact_id ON ghl_contact_custom_fields(contact_id);
CREATE INDEX IF NOT EXISTS idx_ghl_contact_custom_fields_field_id ON ghl_contact_custom_fields(field_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_ghl_contact_custom_fields_unique ON ghl_contact_custom_fields(contact_id, field_id);

-- Enable RLS
ALTER TABLE ghl_contact_custom_fields ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_contact_custom_fields" ON ghl_contact_custom_fields;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_contact_custom_fields" ON ghl_contact_custom_fields;
DROP POLICY IF EXISTS "Allow anonymous update ghl_contact_custom_fields" ON ghl_contact_custom_fields;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_contact_custom_fields" ON ghl_contact_custom_fields;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_contact_custom_fields" ON ghl_contact_custom_fields;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_contact_custom_fields"
  ON ghl_contact_custom_fields
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_contact_custom_fields"
  ON ghl_contact_custom_fields
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_contact_custom_fields"
  ON ghl_contact_custom_fields
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_contact_custom_fields"
  ON ghl_contact_custom_fields
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_contact_custom_fields"
  ON ghl_contact_custom_fields
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_contact_custom_fields_updated_at
  BEFORE UPDATE ON ghl_contact_custom_fields
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

