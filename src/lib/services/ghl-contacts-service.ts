/**
 * GHL Contacts CRUD Service
 * Provides CRUD operations for GHL contacts stored in Supabase
 */

import { supabase } from '../supabase';

export interface GHLContact {
  id: string;
  ghl_id: string;
  first_name?: string | null;
  last_name?: string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  address1?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postal_code?: string | null;
  company_name?: string | null;
  website?: string | null;
  source?: string | null;
  date_of_birth?: string | null;
  dnd: boolean;
  location_id: string;
  assigned_to?: string | null;
  date_added?: string | null;
  created_at: string;
  updated_at: string;
  last_synced_at?: string | null;
}

export interface CreateGHLContactInput {
  ghl_id: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  email?: string;
  phone?: string;
  address1?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  company_name?: string;
  website?: string;
  source?: string;
  date_of_birth?: string;
  dnd?: boolean;
  location_id: string;
  assigned_to?: string;
  date_added?: string;
}

export interface UpdateGHLContactInput {
  first_name?: string;
  last_name?: string;
  name?: string;
  email?: string;
  phone?: string;
  address1?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  company_name?: string;
  website?: string;
  source?: string;
  date_of_birth?: string;
  dnd?: boolean;
  assigned_to?: string;
}

export class GHLContactsService {
  /**
   * Get all contacts with pagination
   */
  async getAll(params?: {
    limit?: number;
    offset?: number;
    search?: string;
    assigned_to?: string;
  }): Promise<{ data: GHLContact[]; count: number }> {
    let query = supabase
      .from('ghl_contacts')
      .select('*', { count: 'exact' });

    if (params?.search) {
      query = query.or(`first_name.ilike.%${params.search}%,last_name.ilike.%${params.search}%,name.ilike.%${params.search}%,email.ilike.%${params.search}%,phone.ilike.%${params.search}%`);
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
   * Get contact by ID
   */
  async getById(id: string): Promise<GHLContact | null> {
    const { data, error } = await supabase
      .from('ghl_contacts')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Get contact by GHL ID
   */
  async getByGHLId(ghlId: string): Promise<GHLContact | null> {
    const { data, error } = await supabase
      .from('ghl_contacts')
      .select('*')
      .eq('ghl_id', ghlId)
      .single();

    if (error && error.code !== 'PGRST116') throw error;
    return data;
  }

  /**
   * Create a new contact
   */
  async create(input: CreateGHLContactInput): Promise<GHLContact> {
    const { data, error } = await supabase
      .from('ghl_contacts')
      .insert({
        ...input,
        dnd: input.dnd || false,
        last_synced_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Update a contact
   */
  async update(id: string, input: UpdateGHLContactInput): Promise<GHLContact> {
    const { data, error } = await supabase
      .from('ghl_contacts')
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
   * Delete a contact
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('ghl_contacts')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  /**
   * Bulk delete contacts
   */
  async bulkDelete(ids: string[]): Promise<void> {
    const { error } = await supabase
      .from('ghl_contacts')
      .delete()
      .in('id', ids);

    if (error) throw error;
  }
}

