/**
 * Calendars Master Table Component
 * CRUD operations for GHL calendars
 */

import { useState } from 'react';
import { BaseMasterTable, Column } from './BaseMasterTable';
import { GHLCalendarsService, GHLCalendar, CreateGHLCalendarInput, UpdateGHLCalendarInput } from '../../lib/services/ghl-calendars-service';
import { GHL_LOCATION_ID } from '../../lib/ghl-api';

const calendarsService = new GHLCalendarsService();

export function CalendarsMasterTable() {
  const [saving, setSaving] = useState(false);

  const columns: Column<GHLCalendar>[] = [
    { key: 'ghl_id', label: 'GHL ID' },
    { key: 'name', label: 'Nombre' },
    { key: 'description', label: 'Descripción' },
    {
      key: 'last_synced_at',
      label: 'Última Sincronización',
      render: (value) => value ? new Date(value).toLocaleString('es-ES') : '-',
    },
  ];

  const renderCreateForm = () => {
    const [formData, setFormData] = useState<CreateGHLCalendarInput>({
      ghl_id: '',
      name: '',
      description: '',
      location_id: GHL_LOCATION_ID,
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await calendarsService.create(formData);
        window.location.reload();
      } catch (error) {
        console.error('Error creating calendar:', error);
        alert('Error al crear el calendario');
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
          <label className="block text-sm font-medium text-gray-300 mb-1">Nombre *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Descripción</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            rows={3}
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

  const renderEditForm = (calendar: GHLCalendar, onClose: () => void) => {
    const [formData, setFormData] = useState<UpdateGHLCalendarInput>({
      name: calendar.name,
      description: calendar.description || '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await calendarsService.update(calendar.id, formData);
        onClose();
      } catch (error) {
        console.error('Error updating calendar:', error);
        alert('Error al actualizar el calendario');
      } finally {
        setSaving(false);
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Nombre *</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Descripción</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            rows={3}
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
      title="Calendarios"
      columns={columns}
      service={calendarsService}
      renderCreateForm={renderCreateForm}
      renderEditForm={renderEditForm}
      getRowId={(row) => row.id}
      pageSize={10}
    />
  );
}

