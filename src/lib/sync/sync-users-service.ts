/**
 * Sync Users Service
 * Synchronizes GoHighLevel users to Supabase
 */

import { BaseSyncService, SyncResult, SyncType } from './sync-service';
import { supabase } from '../supabase';
import { getHeaders, GHL_API_BASE, GHL_LOCATION_ID } from '../ghl-api';

interface GHLUser {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  extension?: string;
  role?: string;
  permissions?: Record<string, any>;
  locationId?: string;
  companyId?: string;
  profilePhoto?: string;
}

export class SyncUsersService extends BaseSyncService {
  constructor(locationId: string) {
    super('users', locationId);
  }

  async sync(syncType: SyncType): Promise<SyncResult> {
    const logId = await this.startSyncLog(syncType);
    const errors: string[] = [];
    let recordsSynced = 0;

    try {
      console.log(`🔄 Starting ${syncType} sync for users...`);

      // Fetch users from GHL API
      const users = await this.fetchUsersFromGHL();
      
      if (!users || users.length === 0) {
        console.log('⚠️ No users found in GHL');
        await this.completeSyncLog(logId || '', 'success', 0);
        return { success: true, recordsSynced: 0, errors, logId: logId || undefined };
      }

      // Sync each user
      for (const user of users) {
        try {
          await this.syncUser(user);
          recordsSynced++;
          await this.rateLimit(50); // Rate limit between users
        } catch (error) {
          const errorMsg = `Error syncing user ${user.id}: ${error instanceof Error ? error.message : 'Unknown error'}`;
          errors.push(errorMsg);
          console.error(`❌ ${errorMsg}`);
        }
      }

      await this.completeSyncLog(logId || '', 'success', recordsSynced);
      console.log(`✅ Users sync completed: ${recordsSynced} users synced`);

      return {
        success: errors.length === 0,
        recordsSynced,
        errors,
        logId: logId || undefined,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.push(errorMessage);
      await this.completeSyncLog(logId || '', 'error', recordsSynced, errorMessage);
      console.error(`❌ Users sync failed:`, errorMessage);
      
      return {
        success: false,
        recordsSynced,
        errors,
        logId: logId || undefined,
      };
    }
  }

  private async fetchUsersFromGHL(): Promise<GHLUser[]> {
    try {
      const response = await fetch(`${GHL_API_BASE}/users/`, {
        method: 'GET',
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`GHL API error: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data) ? data : data.users || [];
    } catch (error) {
      console.error('❌ Error fetching users from GHL:', error);
      throw error;
    }
  }

  private async syncUser(user: GHLUser): Promise<void> {
    try {
      // Check if user exists
      const { data: existing } = await supabase
        .from('ghl_users')
        .select('id')
        .eq('ghl_id', user.id)
        .single();

      const userData = {
        ghl_id: user.id,
        first_name: user.firstName || null,
        last_name: user.lastName || null,
        email: user.email || null,
        phone: user.phone || null,
        extension: user.extension || null,
        role: user.role || null,
        permissions: user.permissions || null,
        location_id: user.locationId || this.locationId,
        company_id: user.companyId || null,
        profile_photo: user.profilePhoto || null,
        last_synced_at: new Date().toISOString(),
      };

      if (existing) {
        // Update existing user
        const { error } = await supabase
          .from('ghl_users')
          .update(userData)
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new user
        const { error } = await supabase
          .from('ghl_users')
          .insert(userData);

        if (error) throw error;
      }
    } catch (error) {
      console.error(`❌ Error syncing user ${user.id}:`, error);
      throw error;
    }
  }
}

