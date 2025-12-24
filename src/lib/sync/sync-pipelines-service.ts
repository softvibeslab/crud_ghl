/**
 * Sync Pipelines Service
 * Synchronizes GoHighLevel pipelines and stages to Supabase
 */

import { BaseSyncService, SyncResult, SyncType } from './sync-service';
import { supabase } from '../supabase';
import { getHeaders, GHL_API_BASE, GHL_LOCATION_ID } from '../ghl-api';

interface GHLPipeline {
  id: string;
  name: string;
  locationId: string;
  stages?: GHLStage[];
}

interface GHLStage {
  id: string;
  name: string;
}

export class SyncPipelinesService extends BaseSyncService {
  constructor(locationId: string) {
    super('pipelines', locationId);
  }

  async sync(syncType: SyncType): Promise<SyncResult> {
    const logId = await this.startSyncLog(syncType);
    const errors: string[] = [];
    let recordsSynced = 0;

    try {
      console.log(`🔄 Starting ${syncType} sync for pipelines...`);

      // Fetch pipelines from GHL API
      const pipelines = await this.fetchPipelinesFromGHL();
      
      if (!pipelines || pipelines.length === 0) {
        console.log('⚠️ No pipelines found in GHL');
        await this.completeSyncLog(logId || '', 'success', 0);
        return { success: true, recordsSynced: 0, errors, logId: logId || undefined };
      }

      // Sync each pipeline and its stages
      for (const pipeline of pipelines) {
        try {
          const pipelineId = await this.syncPipeline(pipeline);
          recordsSynced++;

          // Sync stages if available
          if (pipeline.stages && pipeline.stages.length > 0) {
            await this.syncStages(pipelineId, pipeline.stages);
          }

          await this.rateLimit(50);
        } catch (error) {
          const errorMsg = `Error syncing pipeline ${pipeline.id}: ${error instanceof Error ? error.message : 'Unknown error'}`;
          errors.push(errorMsg);
          console.error(`❌ ${errorMsg}`);
        }
      }

      await this.completeSyncLog(logId || '', 'success', recordsSynced);
      console.log(`✅ Pipelines sync completed: ${recordsSynced} pipelines synced`);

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
      console.error(`❌ Pipelines sync failed:`, errorMessage);
      
      return {
        success: false,
        recordsSynced,
        errors,
        logId: logId || undefined,
      };
    }
  }

  private async fetchPipelinesFromGHL(): Promise<GHLPipeline[]> {
    try {
      const response = await fetch(
        `${GHL_API_BASE}/opportunities/pipelines?locationId=${GHL_LOCATION_ID}`,
        {
          method: 'GET',
          headers: getHeaders(),
        }
      );

      if (!response.ok) {
        throw new Error(`GHL API error: ${response.status}`);
      }

      const data = await response.json();
      return Array.isArray(data.pipelines) ? data.pipelines : [];
    } catch (error) {
      console.error('❌ Error fetching pipelines from GHL:', error);
      throw error;
    }
  }

  private async syncPipeline(pipeline: GHLPipeline): Promise<string> {
    try {
      // Check if pipeline exists
      const { data: existing } = await supabase
        .from('ghl_pipelines')
        .select('id')
        .eq('ghl_id', pipeline.id)
        .single();

      const pipelineData = {
        ghl_id: pipeline.id,
        name: pipeline.name,
        location_id: pipeline.locationId || this.locationId,
        last_synced_at: new Date().toISOString(),
      };

      if (existing) {
        // Update existing pipeline
        const { error } = await supabase
          .from('ghl_pipelines')
          .update(pipelineData)
          .eq('id', existing.id);

        if (error) throw error;
        return existing.id;
      } else {
        // Insert new pipeline
        const { data, error } = await supabase
          .from('ghl_pipelines')
          .insert(pipelineData)
          .select('id')
          .single();

        if (error) throw error;
        return data.id;
      }
    } catch (error) {
      console.error(`❌ Error syncing pipeline ${pipeline.id}:`, error);
      throw error;
    }
  }

  private async syncStages(pipelineId: string, stages: GHLStage[]): Promise<void> {
    for (let i = 0; i < stages.length; i++) {
      const stage = stages[i];
      try {
        // Check if stage exists
        const { data: existing } = await supabase
          .from('ghl_pipeline_stages')
          .select('id')
          .eq('ghl_id', stage.id)
          .single();

        const stageData = {
          ghl_id: stage.id,
          pipeline_id: pipelineId,
          name: stage.name,
          stage_order: i,
          last_synced_at: new Date().toISOString(),
        };

        if (existing) {
          // Update existing stage
          await supabase
            .from('ghl_pipeline_stages')
            .update(stageData)
            .eq('id', existing.id);
        } else {
          // Insert new stage
          await supabase
            .from('ghl_pipeline_stages')
            .insert(stageData);
        }
      } catch (error) {
        console.error(`❌ Error syncing stage ${stage.id}:`, error);
      }
    }
  }
}

