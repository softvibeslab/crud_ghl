/**
 * Opportunities Master Table Component
 * CRUD operations for GHL opportunities
 */

import { useState } from 'react';
import { BaseMasterTable, Column } from './BaseMasterTable';
import { GHLOpportunitiesService, GHLOpportunity, CreateGHLOpportunityInput, UpdateGHLOpportunityInput } from '../../lib/services/ghl-opportunities-service';
import { GHL_LOCATION_ID } from '../../lib/ghl-api';

const opportunitiesService = new GHLOpportunitiesService();

export function OpportunitiesMasterTable() {
  const [saving, setSaving] = useState(false);

  const columns: Column<GHLOpportunity>[] = [
    { key: 'ghl_id', label: 'GHL ID' },
    { key: 'name', label: 'Nombre' },
    {
      key: 'monetary_value',
      label: 'Valor',
      render: (value) => value ? `$${Number(value).toLocaleString('es-ES')}` : '-',
    },
    { key: 'status', label: 'Estado' },
    { key: 'source', label: 'Origen' },
    {
      key: 'last_synced_at',
      label: 'Última Sincronización',
      render: (value) => value ? new Date(value).toLocaleString('es-ES') : '-',
    },
  ];

  const renderCreateForm = () => {
    const [formData, setFormData] = useState<CreateGHLOpportunityInput>({
      ghl_id: '',
      name: '',
      monetary_value: 0,
      status: '',
      source: '',
      location_id: GHL_LOCATION_ID,
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await opportunitiesService.create(formData);
        window.location.reload();
      } catch (error) {
        console.error('Error creating opportunity:', error);
        alert('Error al crear la oportunidad');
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
          <label className="block text-sm font-medium text-gray-300 mb-1">Valor Monetario</label>
          <input
            type="number"
            step="0.01"
            value={formData.monetary_value}
            onChange={(e) => setFormData({ ...formData, monetary_value: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Estado</label>
          <input
            type="text"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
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

  const renderEditForm = (opportunity: GHLOpportunity, onClose: () => void) => {
    const [formData, setFormData] = useState<UpdateGHLOpportunityInput>({
      name: opportunity.name,
      monetary_value: opportunity.monetary_value || 0,
      status: opportunity.status || '',
      source: opportunity.source || '',
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await opportunitiesService.update(opportunity.id, formData);
        onClose();
      } catch (error) {
        console.error('Error updating opportunity:', error);
        alert('Error al actualizar la oportunidad');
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
          <label className="block text-sm font-medium text-gray-300 mb-1">Valor Monetario</label>
          <input
            type="number"
            step="0.01"
            value={formData.monetary_value}
            onChange={(e) => setFormData({ ...formData, monetary_value: parseFloat(e.target.value) || 0 })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Estado</label>
          <input
            type="text"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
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
      title="Oportunidades"
      columns={columns}
      service={opportunitiesService}
      renderCreateForm={renderCreateForm}
      renderEditForm={renderEditForm}
      getRowId={(row) => row.id}
      pageSize={10}
    />
  );
}

