/**
 * Sync Assignments Service
 * Synchronizes contact assignments from contacts data
 * This service works with the contacts sync to track assignment history
 */

import { BaseSyncService, SyncResult, SyncType } from './sync-service';
import { supabase } from '../supabase';

export class SyncAssignmentsService extends BaseSyncService {
  constructor(locationId: string) {
    super('assignments', locationId);
  }

  async sync(syncType: SyncType): Promise<SyncResult> {
    // Assignments are synced as part of contacts sync
    // This service can be used for manual assignment updates
    const logId = await this.startSyncLog(syncType);
    
    await this.completeSyncLog(logId || '', 'success', 0);
    
    return {
      success: true,
      recordsSynced: 0,
      errors: [],
      logId: logId || undefined,
    };
  }

  /**
   * Sync assignment for a specific contact
   */
  async syncContactAssignment(contactId: string, userId: string | null): Promise<void> {
    if (!userId) {
      // Unassign - deactivate all active assignments
      await supabase
        .from('ghl_contact_assignments')
        .update({ 
          is_active: false, 
          unassigned_at: new Date().toISOString() 
        })
        .eq('contact_id', contactId)
        .eq('is_active', true);
      return;
    }

    // Check if this assignment already exists and is active
    const { data: existing } = await supabase
      .from('ghl_contact_assignments')
      .select('id')
      .eq('contact_id', contactId)
      .eq('user_id', userId)
      .eq('is_active', true)
      .single();

    if (existing) {
      // Assignment already exists and is active
      return;
    }

    // Deactivate all other assignments for this contact
    await supabase
      .from('ghl_contact_assignments')
      .update({ 
        is_active: false, 
        unassigned_at: new Date().toISOString() 
      })
      .eq('contact_id', contactId)
      .eq('is_active', true);

    // Create new assignment
    await supabase
      .from('ghl_contact_assignments')
      .insert({
        contact_id: contactId,
        user_id: userId,
        is_active: true,
        assigned_at: new Date().toISOString(),
      });
  }
}

