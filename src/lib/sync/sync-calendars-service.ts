/**
 * Sync Calendars Service
 * Synchronizes GoHighLevel calendars to Supabase
 */

import { BaseSyncService, SyncResult, SyncType } from './sync-service';
import { supabase } from '../supabase';
import { getHeaders, GHL_API_BASE, GHL_LOCATION_ID } from '../ghl-api';

interface GHLCalendar {
  id: string;
  name: string;
  description?: string;
  locationId?: string;
}

export class SyncCalendarsService extends BaseSyncService {
  constructor(locationId: string) {
    super('calendars', locationId);
  }

  async sync(syncType: SyncType): Promise<SyncResult> {
    const logId = await this.startSyncLog(syncType);
    const errors: string[] = [];
    let recordsSynced = 0;

    try {
      console.log(`🔄 Starting ${syncType} sync for calendars...`);

      // Fetch calendars from GHL API
      const calendars = await this.fetchCalendarsFromGHL();
      
      if (!calendars || calendars.length === 0) {
        console.log('⚠️ No calendars found in GHL');
        await this.completeSyncLog(logId || '', 'success', 0);
        return { success: true, recordsSynced: 0, errors, logId: logId || undefined };
      }

      // Sync each calendar
      for (const calendar of calendars) {
        try {
          await this.syncCalendar(calendar);
          recordsSynced++;
          await this.rateLimit(50);
        } catch (error) {
          const errorMsg = `Error syncing calendar ${calendar.id}: ${error instanceof Error ? error.message : 'Unknown error'}`;
          errors.push(errorMsg);
          console.error(`❌ ${errorMsg}`);
        }
      }

      await this.completeSyncLog(logId || '', 'success', recordsSynced);
      console.log(`✅ Calendars sync completed: ${recordsSynced} calendars synced`);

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
      console.error(`❌ Calendars sync failed:`, errorMessage);
      
      return {
        success: false,
        recordsSynced,
        errors,
        logId: logId || undefined,
      };
    }
  }

  private async fetchCalendarsFromGHL(): Promise<GHLCalendar[]> {
    try {
      const response = await fetch(`${GHL_API_BASE}/calendars/`, {
        method: 'GET',
        headers: getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`GHL API error: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data.calendars) ? data.calendars : [];
    } catch (error) {
      console.error('❌ Error fetching calendars from GHL:', error);
      throw error;
    }
  }

  private async syncCalendar(calendar: GHLCalendar): Promise<void> {
    try {
      // Check if calendar exists
      const { data: existing } = await supabase
        .from('ghl_calendars')
        .select('id')
        .eq('ghl_id', calendar.id)
        .single();

      const calendarData = {
        ghl_id: calendar.id,
        name: calendar.name,
        description: calendar.description || null,
        location_id: calendar.locationId || this.locationId,
        last_synced_at: new Date().toISOString(),
      };

      if (existing) {
        // Update existing calendar
        const { error } = await supabase
          .from('ghl_calendars')
          .update(calendarData)
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new calendar
        const { error } = await supabase
          .from('ghl_calendars')
          .insert(calendarData);

        if (error) throw error;
      }
    } catch (error) {
      console.error(`❌ Error syncing calendar ${calendar.id}:`, error);
      throw error;
    }
  }
}

