/**
 * Sync Contacts Service
 * Synchronizes GoHighLevel contacts to Supabase
 */

import { BaseSyncService, SyncResult, SyncType } from './sync-service';
import { supabase } from '../supabase';
import { getHeaders, GHL_API_BASE, GHL_LOCATION_ID } from '../ghl-api';

interface GHLContact {
  id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  phone?: string;
  address1?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  companyName?: string;
  website?: string;
  source?: string;
  dateOfBirth?: string;
  dnd?: boolean;
  locationId?: string;
  assignedTo?: string;
  dateAdded?: string;
  customFields?: Array<{
    id: string;
    value: any;
  }>;
}

export class SyncContactsService extends BaseSyncService {
  constructor(locationId: string) {
    super('contacts', locationId);
  }

  async sync(syncType: SyncType): Promise<SyncResult> {
    const logId = await this.startSyncLog(syncType);
    const errors: string[] = [];
    let recordsSynced = 0;

    try {
      console.log(`🔄 Starting ${syncType} sync for contacts...`);

      // Fetch contacts from GHL API (paginated)
      let skip = 0;
      const limit = 100;
      let hasMore = true;

      while (hasMore) {
        const contacts = await this.fetchContactsFromGHL(skip, limit);
        
        if (!contacts || contacts.length === 0) {
          hasMore = false;
          break;
        }

        // Sync each contact
        for (const contact of contacts) {
          try {
            await this.syncContact(contact);
            recordsSynced++;
            await this.rateLimit(50);
          } catch (error) {
            const errorMsg = `Error syncing contact ${contact.id}: ${error instanceof Error ? error.message : 'Unknown error'}`;
            errors.push(errorMsg);
            console.error(`❌ ${errorMsg}`);
          }
        }

        hasMore = contacts.length === limit;
        skip += limit;
      }

      await this.completeSyncLog(logId || '', 'success', recordsSynced);
      console.log(`✅ Contacts sync completed: ${recordsSynced} contacts synced`);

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
      console.error(`❌ Contacts sync failed:`, errorMessage);
      
      return {
        success: false,
        recordsSynced,
        errors,
        logId: logId || undefined,
      };
    }
  }

  private async fetchContactsFromGHL(skip: number = 0, limit: number = 100): Promise<GHLContact[]> {
    try {
      const queryParams = new URLSearchParams({
        locationId: GHL_LOCATION_ID,
        limit: limit.toString(),
        skip: skip.toString(),
      });

      const response = await fetch(
        `${GHL_API_BASE}/contacts/?${queryParams}`,
        {
          method: 'GET',
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`GHL API error: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data.contacts) ? data.contacts : [];
    } catch (error) {
      console.error('❌ Error fetching contacts from GHL:', error);
      throw error;
    }
  }

  private async syncContact(contact: GHLContact): Promise<void> {
    try {
      // Get assigned user ID if exists
      let assignedUserId: string | null = null;
      if (contact.assignedTo) {
        const { data: user } = await supabase
          .from('ghl_users')
          .select('id')
          .eq('ghl_id', contact.assignedTo)
          .single();
        assignedUserId = user?.id || null;
      }

      // Check if contact exists
      const { data: existing } = await supabase
        .from('ghl_contacts')
        .select('id')
        .eq('ghl_id', contact.id)
        .single();

      const contactData = {
        ghl_id: contact.id,
        first_name: contact.firstName || null,
        last_name: contact.lastName || null,
        name: contact.name || null,
        email: contact.email || null,
        phone: contact.phone || null,
        address1: contact.address1 || null,
        city: contact.city || null,
        state: contact.state || null,
        country: contact.country || null,
        postal_code: contact.postalCode || null,
        company_name: contact.companyName || null,
        website: contact.website || null,
        source: contact.source || null,
        date_of_birth: contact.dateOfBirth ? new Date(contact.dateOfBirth).toISOString().split('T')[0] : null,
        dnd: contact.dnd || false,
        location_id: contact.locationId || this.locationId,
        assigned_to: assignedUserId,
        date_added: contact.dateAdded ? new Date(contact.dateAdded).toISOString() : null,
        last_synced_at: new Date().toISOString(),
      };

      let contactDbId: string;

      if (existing) {
        // Update existing contact
        const { data, error } = await supabase
          .from('ghl_contacts')
          .update(contactData)
          .eq('id', existing.id)
          .select('id')
          .single();

        if (error) throw error;
        contactDbId = data.id;
      } else {
        // Insert new contact
        const { data, error } = await supabase
          .from('ghl_contacts')
          .insert(contactData)
          .select('id')
          .single();

        if (error) throw error;
        contactDbId = data.id;
      }

      // Sync custom fields
      if (contact.customFields && contact.customFields.length > 0) {
        await this.syncCustomFields(contactDbId, contact.customFields);
      }

      // Sync assignment
      if (assignedUserId) {
        await this.syncAssignment(contactDbId, assignedUserId);
      }
    } catch (error) {
      console.error(`❌ Error syncing contact ${contact.id}:`, error);
      throw error;
    }
  }

  private async syncCustomFields(contactId: string, customFields: Array<{ id: string; value: any }>): Promise<void> {
    // Delete existing custom fields for this contact
    await supabase
      .from('ghl_contact_custom_fields')
      .delete()
      .eq('contact_id', contactId);

    // Insert new custom fields
    for (const field of customFields) {
      await supabase
        .from('ghl_contact_custom_fields')
        .insert({
          contact_id: contactId,
          field_id: field.id,
          field_value: field.value,
        });
    }
  }

  private async syncAssignment(contactId: string, userId: string): Promise<void> {
    // Check if active assignment exists
    const { data: existing } = await supabase
      .from('ghl_contact_assignments')
      .select('id')
      .eq('contact_id', contactId)
      .eq('user_id', userId)
      .eq('is_active', true)
      .single();

    if (!existing) {
      // Deactivate all other assignments for this contact
      await supabase
        .from('ghl_contact_assignments')
        .update({ is_active: false, unassigned_at: new Date().toISOString() })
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
}

