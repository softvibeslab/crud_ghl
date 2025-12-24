/*
  # Create GHL Appointments Table

  1. New Tables
    - `ghl_appointments`
      - Stores GoHighLevel appointments/events
      - Foreign keys to ghl_calendars, ghl_contacts, ghl_users
*/

-- Create ghl_appointments table
CREATE TABLE IF NOT EXISTS ghl_appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ghl_id text UNIQUE NOT NULL,
  calendar_id uuid REFERENCES ghl_calendars(id) ON DELETE SET NULL,
  contact_id uuid REFERENCES ghl_contacts(id) ON DELETE SET NULL,
  title text NOT NULL,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  appointment_status text,
  assigned_user_id uuid REFERENCES ghl_users(id) ON DELETE SET NULL,
  address text,
  notes text,
  source text,
  location_id text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  last_synced_at timestamptz
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_appointments_ghl_id ON ghl_appointments(ghl_id);
CREATE INDEX IF NOT EXISTS idx_ghl_appointments_calendar_id ON ghl_appointments(calendar_id);
CREATE INDEX IF NOT EXISTS idx_ghl_appointments_contact_id ON ghl_appointments(contact_id);
CREATE INDEX IF NOT EXISTS idx_ghl_appointments_assigned_user_id ON ghl_appointments(assigned_user_id);
CREATE INDEX IF NOT EXISTS idx_ghl_appointments_start_time ON ghl_appointments(start_time);
CREATE INDEX IF NOT EXISTS idx_ghl_appointments_location_id ON ghl_appointments(location_id);

-- Enable RLS
ALTER TABLE ghl_appointments ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_appointments" ON ghl_appointments;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_appointments" ON ghl_appointments;
DROP POLICY IF EXISTS "Allow anonymous update ghl_appointments" ON ghl_appointments;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_appointments" ON ghl_appointments;
DROP POLICY IF EXISTS "Authenticated users can modify ghl_appointments" ON ghl_appointments;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_appointments"
  ON ghl_appointments
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_appointments"
  ON ghl_appointments
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow anonymous update ghl_appointments"
  ON ghl_appointments
  FOR UPDATE
  TO anon
  USING (true);

CREATE POLICY "Authenticated users can read all ghl_appointments"
  ON ghl_appointments
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can modify ghl_appointments"
  ON ghl_appointments
  FOR ALL
  TO authenticated
  USING (true);

-- Create updated_at trigger
CREATE TRIGGER update_ghl_appointments_updated_at
  BEFORE UPDATE ON ghl_appointments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

