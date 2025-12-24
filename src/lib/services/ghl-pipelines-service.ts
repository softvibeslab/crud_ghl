/**
 * GHL Pipelines CRUD Service
 * Provides CRUD operations for GHL pipelines and stages stored in Supabase
 */

import { supabase } from '../supabase';

export interface GHLPipeline {
  id: string;
  ghl_id: string;
  name: string;
  location_id: string;
  created_at: string;
  updated_at: string;
  last_synced_at?: string | null;
}

export interface GHLPipelineStage {
  id: string;
  ghl_id: string;
  pipeline_id: string;
  name: string;
  stage_order: number;
  created_at: string;
  updated_at: string;
  last_synced_at?: string | null;
}

export interface CreateGHLPipelineInput {
  ghl_id: string;
  name: string;
  location_id: string;
}

export interface UpdateGHLPipelineInput {
  name?: string;
}

export interface CreateGHLPipelineStageInput {
  ghl_id: string;
  pipeline_id: string;
  name: string;
  stage_order?: number;
}

export interface UpdateGHLPipelineStageInput {
  name?: string;
  stage_order?: number;
}

export class GHLPipelinesService {
  /**
   * Get all pipelines with pagination
   */
  async getAllPipelines(params?: {
    limit?: number;
    offset?: number;
    search?: string;
  }): Promise<{ data: GHLPipeline[]; count: number }> {
    let query = supabase
      .from('ghl_pipelines')
      .select('*', { count: 'exact' });

    if (params?.search) {
      query = query.ilike('name', `%${params.search}%`);
    }

    if (params?.limit) {
      query = query.limit(params.limit);
    }

    if (params?.offset) {
      query = query.range(params.offset, params.offset + (params.limit || 10) - 1);
    }

    query = query.order('created_at', { ascending: false });

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      data: data || [],
      count: count || 0,
    };
  }

  /**
   * Get pipeline by ID with stages
   */
  async getPipelineWithStages(id: string): Promise<{ pipeline: GHLPipeline; stages: GHLPipelineStage[] } | null> {
    const { data: pipeline, error: pipelineError } = await supabase
      .from('ghl_pipelines')
      .select('*')
      .eq('id', id)
      .single();

    if (pipelineError) throw pipelineError;
    if (!pipeline) return null;

    const { data: stages, error: stagesError } = await supabase
      .from('ghl_pipeline_stages')
      .select('*')
      .eq('pipeline_id', id)
      .order('stage_order', { ascending: true });

    if (stagesError) throw stagesError;

    return {
      pipeline,
      stages: stages || [],
    };
  }

  /**
   * Create a new pipeline
   */
  async createPipeline(input: CreateGHLPipelineInput): Promise<GHLPipeline> {
    const { data, error } = await supabase
      .from('ghl_pipelines')
      .insert({
        ...input,
        last_synced_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Update a pipeline
   */
  async updatePipeline(id: string, input: UpdateGHLPipelineInput): Promise<GHLPipeline> {
    const { data, error } = await supabase
      .from('ghl_pipelines')
      .update({
        ...input,
        last_synced_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Delete a pipeline (cascades to stages)
   */
  async deletePipeline(id: string): Promise<void> {
    const { error } = await supabase
      .from('ghl_pipelines')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  /**
   * Get stages for a pipeline
   */
  async getStages(pipelineId: string): Promise<GHLPipelineStage[]> {
    const { data, error } = await supabase
      .from('ghl_pipeline_stages')
      .select('*')
      .eq('pipeline_id', pipelineId)
      .order('stage_order', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  /**
   * Create a new stage
   */
  async createStage(input: CreateGHLPipelineStageInput): Promise<GHLPipelineStage> {
    const { data, error } = await supabase
      .from('ghl_pipeline_stages')
      .insert({
        ...input,
        stage_order: input.stage_order || 0,
        last_synced_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Update a stage
   */
  async updateStage(id: string, input: UpdateGHLPipelineStageInput): Promise<GHLPipelineStage> {
    const { data, error } = await supabase
      .from('ghl_pipeline_stages')
      .update({
        ...input,
        last_synced_at: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Delete a stage
   */
  async deleteStage(id: string): Promise<void> {
    const { error } = await supabase
      .from('ghl_pipeline_stages')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}

