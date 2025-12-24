/**
 * Sync Appointments Service
 * Synchronizes GoHighLevel appointments to Supabase
 */

import { BaseSyncService, SyncResult, SyncType } from './sync-service';
import { supabase } from '../supabase';
import { getHeaders, GHL_API_BASE, GHL_LOCATION_ID } from '../ghl-api';

interface GHLAppointment {
  id: string;
  calendarId?: string;
  contactId?: string;
  title: string;
  startTime: string;
  endTime: string;
  appointmentStatus?: string;
  assignedUserId?: string;
  address?: string;
  notes?: string;
  source?: string;
  locationId?: string;
}

export class SyncAppointmentsService extends BaseSyncService {
  constructor(locationId: string) {
    super('appointments', locationId);
  }

  async sync(syncType: SyncType): Promise<SyncResult> {
    const logId = await this.startSyncLog(syncType);
    const errors: string[] = [];
    let recordsSynced = 0;

    try {
      console.log(`🔄 Starting ${syncType} sync for appointments...`);

      // Fetch appointments from GHL API
      const appointments = await this.fetchAppointmentsFromGHL();
      
      if (!appointments || appointments.length === 0) {
        console.log('⚠️ No appointments found in GHL');
        await this.completeSyncLog(logId || '', 'success', 0);
        return { success: true, recordsSynced: 0, errors, logId: logId || undefined };
      }

      // Sync each appointment
      for (const appointment of appointments) {
        try {
          await this.syncAppointment(appointment);
          recordsSynced++;
          await this.rateLimit(50);
        } catch (error) {
          const errorMsg = `Error syncing appointment ${appointment.id}: ${error instanceof Error ? error.message : 'Unknown error'}`;
          errors.push(errorMsg);
          console.error(`❌ ${errorMsg}`);
        }
      }

      await this.completeSyncLog(logId || '', 'success', recordsSynced);
      console.log(`✅ Appointments sync completed: ${recordsSynced} appointments synced`);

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
      console.error(`❌ Appointments sync failed:`, errorMessage);
      
      return {
        success: false,
        recordsSynced,
        errors,
        logId: logId || undefined,
      };
    }
  }

  private async fetchAppointmentsFromGHL(): Promise<GHLAppointment[]> {
    try {
      const queryParams = new URLSearchParams({
        locationId: GHL_LOCATION_ID,
      });

      const response = await fetch(
        `${GHL_API_BASE}/calendars/events/appointments?${queryParams}`,
        {
          method: 'GET',
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`GHL API error: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data.appointments) ? data.appointments : [];
    } catch (error) {
      console.error('❌ Error fetching appointments from GHL:', error);
      throw error;
    }
  }

  private async syncAppointment(appointment: GHLAppointment): Promise<void> {
    try {
      // Get related IDs
      let calendarDbId: string | null = null;
      let contactDbId: string | null = null;
      let assignedUserDbId: string | null = null;

      if (appointment.calendarId) {
        const { data: calendar } = await supabase
          .from('ghl_calendars')
          .select('id')
          .eq('ghl_id', appointment.calendarId)
          .single();
        calendarDbId = calendar?.id || null;
      }

      if (appointment.contactId) {
        const { data: contact } = await supabase
          .from('ghl_contacts')
          .select('id')
          .eq('ghl_id', appointment.contactId)
          .single();
        contactDbId = contact?.id || null;
      }

      if (appointment.assignedUserId) {
        const { data: user } = await supabase
          .from('ghl_users')
          .select('id')
          .eq('ghl_id', appointment.assignedUserId)
          .single();
        assignedUserDbId = user?.id || null;
      }

      // Check if appointment exists
      const { data: existing } = await supabase
        .from('ghl_appointments')
        .select('id')
        .eq('ghl_id', appointment.id)
        .single();

      const appointmentData = {
        ghl_id: appointment.id,
        calendar_id: calendarDbId,
        contact_id: contactDbId,
        title: appointment.title,
        start_time: new Date(appointment.startTime).toISOString(),
        end_time: new Date(appointment.endTime).toISOString(),
        appointment_status: appointment.appointmentStatus || null,
        assigned_user_id: assignedUserDbId,
        address: appointment.address || null,
        notes: appointment.notes || null,
        source: appointment.source || null,
        location_id: appointment.locationId || this.locationId,
        last_synced_at: new Date().toISOString(),
      };

      if (existing) {
        // Update existing appointment
        const { error } = await supabase
          .from('ghl_appointments')
          .update(appointmentData)
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new appointment
        const { error } = await supabase
          .from('ghl_appointments')
          .insert(appointmentData);

        if (error) throw error;
      }
    } catch (error) {
      console.error(`❌ Error syncing appointment ${appointment.id}:`, error);
      throw error;
    }
  }
}

