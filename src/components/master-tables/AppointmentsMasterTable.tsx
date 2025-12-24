/**
 * Appointments Master Table Component
 * CRUD operations for GHL appointments
 */

import { useState } from 'react';
import { BaseMasterTable, Column } from './BaseMasterTable';
import { GHLAppointmentsService, GHLAppointment, CreateGHLAppointmentInput, UpdateGHLAppointmentInput } from '../../lib/services/ghl-appointments-service';
import { GHL_LOCATION_ID } from '../../lib/ghl-api';

const appointmentsService = new GHLAppointmentsService();

export function AppointmentsMasterTable() {
  const [saving, setSaving] = useState(false);

  const columns: Column<GHLAppointment>[] = [
    { key: 'ghl_id', label: 'GHL ID' },
    { key: 'title', label: 'Título' },
    {
      key: 'start_time',
      label: 'Inicio',
      render: (value) => value ? new Date(value).toLocaleString('es-ES') : '-',
    },
    {
      key: 'end_time',
      label: 'Fin',
      render: (value) => value ? new Date(value).toLocaleString('es-ES') : '-',
    },
    { key: 'appointment_status', label: 'Estado' },
    {
      key: 'last_synced_at',
      label: 'Última Sincronización',
      render: (value) => value ? new Date(value).toLocaleString('es-ES') : '-',
    },
  ];

  const renderCreateForm = () => {
    const [formData, setFormData] = useState<CreateGHLAppointmentInput>({
      ghl_id: '',
      title: '',
      start_time: '',
      end_time: '',
      appointment_status: '',
      location_id: GHL_LOCATION_ID,
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await appointmentsService.create(formData);
        window.location.reload();
      } catch (error) {
        console.error('Error creating appointment:', error);
        alert('Error al crear la cita');
      } finally {
        setSaving(false);
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">GHL ID *</label>
          <input
            type="text"
            required
            value={formData.ghl_id}
            onChange={(e) => setFormData({ ...formData, ghl_id: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Título *</label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Inicio *</label>
            <input
              type="datetime-local"
              required
              value={formData.start_time ? new Date(formData.start_time).toISOString().slice(0, 16) : ''}
              onChange={(e) => setFormData({ ...formData, start_time: new Date(e.target.value).toISOString() })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Fin *</label>
            <input
              type="datetime-local"
              required
              value={formData.end_time ? new Date(formData.end_time).toISOString().slice(0, 16) : ''}
              onChange={(e) => setFormData({ ...formData, end_time: new Date(e.target.value).toISOString() })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Estado</label>
          <input
            type="text"
            value={formData.appointment_status}
            onChange={(e) => setFormData({ ...formData, appointment_status: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg"
          >
            {saving ? 'Guardando...' : 'Crear'}
          </button>
        </div>
      </form>
    );
  };

  const renderEditForm = (appointment: GHLAppointment, onClose: () => void) => {
    const [formData, setFormData] = useState<UpdateGHLAppointmentInput>({
      title: appointment.title,
      start_time: appointment.start_time,
      end_time: appointment.end_time,
      appointment_status: appointment.appointment_status || '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await appointmentsService.update(appointment.id, formData);
        onClose();
      } catch (error) {
        console.error('Error updating appointment:', error);
        alert('Error al actualizar la cita');
      } finally {
        setSaving(false);
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Título *</label>
          <input
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Inicio *</label>
            <input
              type="datetime-local"
              required
              value={formData.start_time ? new Date(formData.start_time).toISOString().slice(0, 16) : ''}
              onChange={(e) => setFormData({ ...formData, start_time: new Date(e.target.value).toISOString() })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Fin *</label>
            <input
              type="datetime-local"
              required
              value={formData.end_time ? new Date(formData.end_time).toISOString().slice(0, 16) : ''}
              onChange={(e) => setFormData({ ...formData, end_time: new Date(e.target.value).toISOString() })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Estado</label>
          <input
            type="text"
            value={formData.appointment_status}
            onChange={(e) => setFormData({ ...formData, appointment_status: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div className="flex gap-2 justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg"
          >
            {saving ? 'Guardando...' : 'Guardar'}
          </button>
        </div>
      </form>
    );
  };

  return (
    <BaseMasterTable
      title="Citas"
      columns={columns}
      service={appointmentsService}
      renderCreateForm={renderCreateForm}
      renderEditForm={renderEditForm}
      getRowId={(row) => row.id}
      pageSize={10}
    />
  );
}

