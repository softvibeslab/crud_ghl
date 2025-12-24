/*
  # Create GHL Sync Log Table

  1. New Tables
    - `ghl_sync_log`
      - Tracks synchronization operations
      - Logs success/failure, records synced, errors
*/

-- Create ghl_sync_log table
CREATE TABLE IF NOT EXISTS ghl_sync_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id text,
  sync_type text NOT NULL CHECK (sync_type IN ('full', 'incremental', 'webhook')),
  status text NOT NULL CHECK (status IN ('success', 'error', 'in_progress')),
  records_synced integer DEFAULT 0,
  error_message text,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_ghl_sync_log_entity_type ON ghl_sync_log(entity_type);
CREATE INDEX IF NOT EXISTS idx_ghl_sync_log_status ON ghl_sync_log(status);
CREATE INDEX IF NOT EXISTS idx_ghl_sync_log_started_at ON ghl_sync_log(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_ghl_sync_log_entity_type_status ON ghl_sync_log(entity_type, status);

-- Enable RLS
ALTER TABLE ghl_sync_log ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow anonymous read ghl_sync_log" ON ghl_sync_log;
DROP POLICY IF EXISTS "Allow anonymous insert ghl_sync_log" ON ghl_sync_log;
DROP POLICY IF EXISTS "Authenticated users can read all ghl_sync_log" ON ghl_sync_log;
DROP POLICY IF EXISTS "Authenticated users can insert ghl_sync_log" ON ghl_sync_log;

-- Create policies
CREATE POLICY "Allow anonymous read ghl_sync_log"
  ON ghl_sync_log
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow anonymous insert ghl_sync_log"
  ON ghl_sync_log
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Authenticated users can read all ghl_sync_log"
  ON ghl_sync_log
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert ghl_sync_log"
  ON ghl_sync_log
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

