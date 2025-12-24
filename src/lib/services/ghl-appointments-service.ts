/**
 * GHL Appointments CRUD Service
 * Provides CRUD operations for GHL appointments stored in Supabase
 */

import { supabase } from '../supabase';

export interface GHLAppointment {
  id: string;
  ghl_id: string;
  calendar_id?: string | null;
  contact_id?: string | null;
  title: string;
  start_time: string;
  end_time: string;
  appointment_status?: string | null;
  assigned_user_id?: string | null;
  address?: string | null;
  notes?: string | null;
  source?: string | null;
  location_id: string;
  created_at: string;
  updated_at: string;
  last_synced_at?: string | null;
}

export interface CreateGHLAppointmentInput {
  ghl_id: string;
  calendar_id?: string;
  contact_id?: string;
  title: string;
  start_time: string;
  end_time: string;
  appointment_status?: string;
  assigned_user_id?: string;
  address?: string;
  notes?: string;
  source?: string;
  location_id: string;
}

export interface UpdateGHLAppointmentInput {
  calendar_id?: string;
  contact_id?: string;
  title?: string;
  start_time?: string;
  end_time?: string;
  appointment_status?: string;
  assigned_user_id?: string;
  address?: string;
  notes?: string;
}

export class GHLAppointmentsService {
  /**
   * Get all appointments with pagination
   */
  async getAll(params?: {
    limit?: number;
    offset?: number;
    search?: string;
    calendar_id?: string;
    contact_id?: string;
    start_date?: string;
    end_date?: string;
  }): Promise<{ data: GHLAppointment[]; count: number }> {
    let query = supabase
      .from('ghl_appointments')
      .select('*', { count: 'exact' });

    if (params?.search) {
      query = query.ilike('title', `%${params.search}%`);
    }

    if (params?.calendar_id) {
      query = query.eq('calendar_id', params.calendar_id);
    }

    if (params?.contact_id) {
      query = query.eq('contact_id', params.contact_id);
    }

    if (params?.start_date) {
      query = query.gte('start_time', params.start_date);
    }

    if (params?.end_date) {
      query = query.lte('end_time', params.end_date);
    }

    if (params?.limit) {
      query = query.limit(params.limit);
    }

    if (params?.offset) {
      query = query.range(params.offset, params.offset + (params.limit || 10) - 1);
    }

    query = query.order('start_time', { ascending: false });

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      data: data || [],
      count: count || 0,
    };
  }

  /**
   * Get appointment by ID
   */
  async getById(id: string): Promise<GHLAppointment | null> {
    const { data, error } = await supabase
      .from('ghl_appointments')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Create a new appointment
   */
  async create(input: CreateGHLAppointmentInput): Promise<GHLAppointment> {
    const { data, error } = await supabase
      .from('ghl_appointments')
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
   * Update an appointment
   */
  async update(id: string, input: UpdateGHLAppointmentInput): Promise<GHLAppointment> {
    const { data, error } = await supabase
      .from('ghl_appointments')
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
   * Delete an appointment
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('ghl_appointments')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }

  /**
   * Bulk delete appointments
   */
  async bulkDelete(ids: string[]): Promise<void> {
    const { error } = await supabase
      .from('ghl_appointments')
      .delete()
      .in('id', ids);

    if (error) throw error;
  }
}

