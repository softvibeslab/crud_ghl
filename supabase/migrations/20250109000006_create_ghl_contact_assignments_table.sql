/*
  # Create GHL Contact Assignments Table

  1. New Tables
    - `ghl_contact_assignments`
      - Tracks assignment history of contacts to users
      - Supports historical tracking with is_active flag
*/

-- Create ghl_contact_assignments table
CREATE TABLE IF NOT EXISTS ghl_contact_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id uuid NOT NULL REFERENCES ghl_contacts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES ghl_users(id) ON DELETE CASCADE,
  assigned_at timestamptz DEFAULT now(),
  unassigned_at timestamptz,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_contact_assignments_contact_id ON ghl_contact_assignments(contact_id);
CREATE INDEX IF NOT EXISTS idx_ghl_contact_assignments_user_id ON ghl_contact_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_ghl_contact_assignments_active ON ghl_contact_assignments(contact_id, is_active) WHERE is_active = true;

-- Enable RLS
ALTER TABLE ghl_contact_assignments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_contact_assignments" ON ghl_contact_assignments;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_contact_assignments" ON ghl_contact_assignments;
DROP POLICY IF EXISTS "Allow anonymous update ghl_contact_assignments" ON ghl_contact_assignments;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_contact_assignments" ON ghl_contact_assignments;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_contact_assignments" ON ghl_contact_assignments;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_contact_assignments"
  ON ghl_contact_assignments
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_contact_assignments"
  ON ghl_contact_assignments
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_contact_assignments"
  ON ghl_contact_assignments
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_contact_assignments"
  ON ghl_contact_assignments
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_contact_assignments"
  ON ghl_contact_assignments
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_contact_assignments_updated_at
  BEFORE UPDATE ON ghl_contact_assignments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

