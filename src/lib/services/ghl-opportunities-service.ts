/**
 * GHL Opportunities CRUD Service
 * Provides CRUD operations for GHL opportunities stored in Supabase
 */

import { supabase } from '../supabase';

export interface GHLOpportunity {
  id: string;
  ghl_id: string;
  name: string;
  contact_id?: string | null;
  pipeline_id?: string | null;
  pipeline_stage_id?: string | null;
  monetary_value?: number | null;
  status?: string | null;
  assigned_to?: string | null;
  source?: string | null;
  location_id: string;
  date_added?: string | null;
  created_at: string;
  updated_at: string;
  last_synced_at?: string | null;
}

export interface CreateGHLOpportunityInput {
  ghl_id: string;
  name: string;
  contact_id?: string;
  pipeline_id?: string;
  pipeline_stage_id?: string;
  monetary_value?: number;
  status?: string;
  assigned_to?: string;
  source?: string;
  location_id: string;
  date_added?: string;
}

export interface UpdateGHLOpportunityInput {
  name?: string;
  contact_id?: string;
  pipeline_id?: string;
  pipeline_stage_id?: string;
  monetary_value?: number;
  status?: string;
  assigned_to?: string;
  source?: string;
}

export class GHLOpportunitiesService {
  /**
   * Get all opportunities with pagination
   */
  async getAll(params?: {
    limit?: number;
    offset?: number;
    search?: string;
    pipeline_id?: string;
    status?: string;
    assigned_to?: string;
  }): Promise<{ data: GHLOpportunity[]; count: number }> {
    let query = supabase
      .from('ghl_opportunities')
      .select('*', { count: 'exact' });

    if (params?.search) {
      query = query.ilike('name', `%${params.search}%`);
    }

    if (params?.pipeline_id) {
      query = query.eq('pipeline_id', params.pipeline_id);
    }

    if (params?.status) {
      query = query.eq('status', params.status);
    }

    if (params?.assigned_to) {
      query = query.eq('assigned_to', params.assigned_to);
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
   * Get opportunity by ID
   */
  async getById(id: string): Promise<GHLOpportunity | null> {
    const { data, error } = await supabase
      .from('ghl_opportunities')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Create a new opportunity
   */
  async create(input: CreateGHLOpportunityInput): Promise<GHLOpportunity> {
    const { data, error } = await supabase
      .from('ghl_opportunities')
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
   * Update an opportunity
   */
  async update(id: string, input: UpdateGHLOpportunityInput): Promise<GHLOpportunity> {
    const { data, error } = await supabase
      .from('ghl_opportunities')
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
   * Delete an opportunity
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('ghl_opportunities')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  /**
   * Bulk delete opportunities
   */
  async bulkDelete(ids: string[]): Promise<void> {
    const { error } = await supabase
      .from('ghl_opportunities')
      .delete()
      .in('id', ids);

    if (error) throw error;
  }
}

