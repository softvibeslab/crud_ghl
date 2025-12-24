/**
 * Sync Opportunities Service
 * Synchronizes GoHighLevel opportunities to Supabase
 */

import { BaseSyncService, SyncResult, SyncType } from './sync-service';
import { supabase } from '../supabase';
import { getHeaders, GHL_API_BASE, GHL_LOCATION_ID } from '../ghl-api';

interface GHLOpportunity {
  id: string;
  name: string;
  contactId?: string;
  pipelineId?: string;
  pipelineStageId?: string;
  monetaryValue?: number;
  status?: string;
  assignedTo?: string;
  source?: string;
  locationId?: string;
  dateAdded?: string;
}

export class SyncOpportunitiesService extends BaseSyncService {
  constructor(locationId: string) {
    super('opportunities', locationId);
  }

  async sync(syncType: SyncType): Promise<SyncResult> {
    const logId = await this.startSyncLog(syncType);
    const errors: string[] = [];
    let recordsSynced = 0;

    try {
      console.log(`🔄 Starting ${syncType} sync for opportunities...`);

      // Fetch opportunities from GHL API
      const opportunities = await this.fetchOpportunitiesFromGHL();
      
      if (!opportunities || opportunities.length === 0) {
        console.log('⚠️ No opportunities found in GHL');
        await this.completeSyncLog(logId || '', 'success', 0);
        return { success: true, recordsSynced: 0, errors, logId: logId || undefined };
      }

      // Sync each opportunity
      for (const opportunity of opportunities) {
        try {
          await this.syncOpportunity(opportunity);
          recordsSynced++;
          await this.rateLimit(50);
        } catch (error) {
          const errorMsg = `Error syncing opportunity ${opportunity.id}: ${error instanceof Error ? error.message : 'Unknown error'}`;
          errors.push(errorMsg);
          console.error(`❌ ${errorMsg}`);
        }
      }

      await this.completeSyncLog(logId || '', 'success', recordsSynced);
      console.log(`✅ Opportunities sync completed: ${recordsSynced} opportunities synced`);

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
      console.error(`❌ Opportunities sync failed:`, errorMessage);
      
      return {
        success: false,
        recordsSynced,
        errors,
        logId: logId || undefined,
      };
    }
  }

  private async fetchOpportunitiesFromGHL(): Promise<GHLOpportunity[]> {
    try {
      const queryParams = new URLSearchParams({
        location_id: GHL_LOCATION_ID,
      });

      const response = await fetch(
        `${GHL_API_BASE}/opportunities/search?${queryParams}`,
        {
          method: 'GET',
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`GHL API error: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data.opportunities) ? data.opportunities : [];
    } catch (error) {
      console.error('❌ Error fetching opportunities from GHL:', error);
      throw error;
    }
  }

  private async syncOpportunity(opportunity: GHLOpportunity): Promise<void> {
    try {
      // Get related IDs
      let contactDbId: string | null = null;
      let pipelineDbId: string | null = null;
      let pipelineStageDbId: string | null = null;
      let assignedUserDbId: string | null = null;

      if (opportunity.contactId) {
        const { data: contact } = await supabase
          .from('ghl_contacts')
          .select('id')
          .eq('ghl_id', opportunity.contactId)
          .single();
        contactDbId = contact?.id || null;
      }

      if (opportunity.pipelineId) {
        const { data: pipeline } = await supabase
          .from('ghl_pipelines')
          .select('id')
          .eq('ghl_id', opportunity.pipelineId)
          .single();
        pipelineDbId = pipeline?.id || null;
      }

      if (opportunity.pipelineStageId) {
        const { data: stage } = await supabase
          .from('ghl_pipeline_stages')
          .select('id')
          .eq('ghl_id', opportunity.pipelineStageId)
          .single();
        pipelineStageDbId = stage?.id || null;
      }

      if (opportunity.assignedTo) {
        const { data: user } = await supabase
          .from('ghl_users')
          .select('id')
          .eq('ghl_id', opportunity.assignedTo)
          .single();
        assignedUserDbId = user?.id || null;
      }

      // Check if opportunity exists
      const { data: existing } = await supabase
        .from('ghl_opportunities')
        .select('id')
        .eq('ghl_id', opportunity.id)
        .single();

      const opportunityData = {
        ghl_id: opportunity.id,
        name: opportunity.name,
        contact_id: contactDbId,
        pipeline_id: pipelineDbId,
        pipeline_stage_id: pipelineStageDbId,
        monetary_value: opportunity.monetaryValue || null,
        status: opportunity.status || null,
        assigned_to: assignedUserDbId,
        source: opportunity.source || null,
        location_id: opportunity.locationId || this.locationId,
        date_added: opportunity.dateAdded ? new Date(opportunity.dateAdded).toISOString() : null,
        last_synced_at: new Date().toISOString(),
      };

      if (existing) {
        // Update existing opportunity
        const { error } = await supabase
          .from('ghl_opportunities')
          .update(opportunityData)
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new opportunity
        const { error } = await supabase
          .from('ghl_opportunities')
          .insert(opportunityData);

        if (error) throw error;
      }
    } catch (error) {
      console.error(`❌ Error syncing opportunity ${opportunity.id}:`, error);
      throw error;
    }
  }
}

