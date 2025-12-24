/**
 * GHL Calendars CRUD Service
 * Provides CRUD operations for GHL calendars stored in Supabase
 */

import { supabase } from '../supabase';

export interface GHLCalendar {
  id: string;
  ghl_id: string;
  name: string;
  description?: string | null;
  location_id: string;
  created_at: string;
  updated_at: string;
  last_synced_at?: string | null;
}

export interface CreateGHLCalendarInput {
  ghl_id: string;
  name: string;
  description?: string;
  location_id: string;
}

export interface UpdateGHLCalendarInput {
  name?: string;
  description?: string;
}

export class GHLCalendarsService {
  /**
   * Get all calendars with pagination
   */
  async getAll(params?: {
    limit?: number;
    offset?: number;
    search?: string;
  }): Promise<{ data: GHLCalendar[]; count: number }> {
    let query = supabase
      .from('ghl_calendars')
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
   * Get calendar by ID
   */
  async getById(id: string): Promise<GHLCalendar | null> {
    const { data, error } = await supabase
      .from('ghl_calendars')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Create a new calendar
   */
  async create(input: CreateGHLCalendarInput): Promise<GHLCalendar> {
    const { data, error } = await supabase
      .from('ghl_calendars')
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
   * Update a calendar
   */
  async update(id: string, input: UpdateGHLCalendarInput): Promise<GHLCalendar> {
    const { data, error } = await supabase
      .from('ghl_calendars')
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
   * Delete a calendar
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('ghl_calendars')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
}

