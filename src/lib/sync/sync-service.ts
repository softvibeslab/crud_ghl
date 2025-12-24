/**
 * Base Sync Service
 * Provides common functionality for all sync operations
 */

import { supabase } from '../supabase';

export type SyncType = 'full' | 'incremental' | 'webhook';
export type SyncStatus = 'success' | 'error' | 'in_progress';

export interface SyncLog {
  id: string;
  entity_type: string;
  entity_id?: string;
  sync_type: SyncType;
  status: SyncStatus;
  records_synced: number;
  error_message?: string;
  started_at: string;
  completed_at?: string;
  created_at: string;
}

export interface SyncResult {
  success: boolean;
  recordsSynced: number;
  errors: string[];
  logId?: string;
}

/**
 * Base class for sync services
 */
export abstract class BaseSyncService {
  protected entityType: string;
  protected locationId: string;

  constructor(entityType: string, locationId: string) {
    this.entityType = entityType;
    this.locationId = locationId;
  }

  /**
   * Start a sync log entry
   */
  protected async startSyncLog(
    syncType: SyncType,
    entityId?: string
  ): Promise<string | null> {
    try {
      const { data, error } = await supabase
        .from('ghl_sync_log')
        .insert({
          entity_type: this.entityType,
          entity_id: entityId,
          sync_type: syncType,
          status: 'in_progress',
          records_synced: 0,
          started_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (error) {
        console.error(`❌ Error starting sync log for ${this.entityType}:`, error);
        return null;
      }

      return data?.id || null;
    } catch (error) {
      console.error(`❌ Exception starting sync log for ${this.entityType}:`, error);
      return null;
    }
  }

  /**
   * Update sync log with completion status
   */
  protected async completeSyncLog(
    logId: string,
    status: SyncStatus,
    recordsSynced: number,
    errorMessage?: string
  ): Promise<void> {
    try {
      await supabase
        .from('ghl_sync_log')
        .update({
          status,
          records_synced: recordsSynced,
          error_message: errorMessage,
          completed_at: new Date().toISOString(),
        })
        .eq('id', logId);
    } catch (error) {
      console.error(`❌ Error completing sync log for ${this.entityType}:`, error);
    }
  }

  /**
   * Get last sync time for an entity
   */
  protected async getLastSyncTime(entityId?: string): Promise<Date | null> {
    try {
      let query = supabase
        .from('ghl_sync_log')
        .select('completed_at')
        .eq('entity_type', this.entityType)
        .eq('status', 'success')
        .order('completed_at', { ascending: false })
        .limit(1);

      if (entityId) {
        query = query.eq('entity_id', entityId);
      }

      const { data, error } = await query;

      if (error || !data || data.length === 0) {
        return null;
      }

      return data[0].completed_at ? new Date(data[0].completed_at) : null;
    } catch (error) {
      console.error(`❌ Error getting last sync time for ${this.entityType}:`, error);
      return null;
    }
  }

  /**
   * Abstract method to be implemented by each sync service
   */
  abstract sync(syncType: SyncType): Promise<SyncResult>;

  /**
   * Rate limiting helper - wait between API calls
   */
  protected async rateLimit(ms: number = 100): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Retry helper for API calls
   */
  protected async retry<T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: Error | null = null;

    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        if (i < maxRetries - 1) {
          await this.rateLimit(delay * (i + 1));
        }
      }
    }

    throw lastError || new Error('Max retries exceeded');
  }
}

