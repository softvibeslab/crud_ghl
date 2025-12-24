/**
 * GHL Users CRUD Service
 * Provides CRUD operations for GHL users stored in Supabase
 */

import { supabase } from '../supabase';

export interface GHLUser {
  id: string;
  ghl_id: string;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  phone?: string | null;
  extension?: string | null;
  role?: string | null;
  permissions?: Record<string, any> | null;
  location_id?: string | null;
  company_id?: string | null;
  profile_photo?: string | null;
  created_at: string;
  updated_at: string;
  last_synced_at?: string | null;
}

export interface CreateGHLUserInput {
  ghl_id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  extension?: string;
  role?: string;
  permissions?: Record<string, any>;
  location_id?: string;
  company_id?: string;
  profile_photo?: string;
}

export interface UpdateGHLUserInput {
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  extension?: string;
  role?: string;
  permissions?: Record<string, any>;
  location_id?: string;
  company_id?: string;
  profile_photo?: string;
}

export class GHLUsersService {
  /**
   * Get all users with pagination
   */
  async getAll(params?: {
    limit?: number;
    offset?: number;
    search?: string;
  }): Promise<{ data: GHLUser[]; count: number }> {
    let query = supabase
      .from('ghl_users')
      .select('*', { count: 'exact' });

    if (params?.search) {
      query = query.or(`first_name.ilike.%${params.search}%,last_name.ilike.%${params.search}%,email.ilike.%${params.search}%`);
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
   * Get user by ID
   */
  async getById(id: string): Promise<GHLUser | null> {
    const { data, error } = await supabase
      .from('ghl_users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Get user by GHL ID
   */
  async getByGHLId(ghlId: string): Promise<GHLUser | null> {
    const { data, error } = await supabase
      .from('ghl_users')
      .select('*')
      .eq('ghl_id', ghlId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  /**
   * Create a new user
   */
  async create(input: CreateGHLUserInput): Promise<GHLUser> {
    const { data, error } = await supabase
      .from('ghl_users')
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
   * Update a user
   */
  async update(id: string, input: UpdateGHLUserInput): Promise<GHLUser> {
    const { data, error } = await supabase
      .from('ghl_users')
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
   * Delete a user
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('ghl_users')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  /**
   * Bulk delete users
   */
  async bulkDelete(ids: string[]): Promise<void> {
    const { error } = await supabase
      .from('ghl_users')
      .delete()
      .in('id', ids);

    if (error) throw error;
  }
}

