/**
 * Pipelines Master Table Component
 * CRUD operations for GHL pipelines
 */

import { useState } from 'react';
import { BaseMasterTable, Column } from './BaseMasterTable';
import { GHLPipelinesService, GHLPipeline, CreateGHLPipelineInput, UpdateGHLPipelineInput } from '../../lib/services/ghl-pipelines-service';
import { GHL_LOCATION_ID } from '../../lib/ghl-api';

const pipelinesService = new GHLPipelinesService();

export function PipelinesMasterTable() {
  const [saving, setSaving] = useState(false);

  const columns: Column<GHLPipeline>[] = [
    { key: 'ghl_id', label: 'GHL ID' },
    { key: 'name', label: 'Nombre' },
    { key: 'location_id', label: 'Location ID' },
    {
      key: 'last_synced_at',
      label: 'Última Sincronización',
      render: (value) => value ? new Date(value).toLocaleString('es-ES') : '-',
    },
  ];

  const renderCreateForm = () => {
    const [formData, setFormData] = useState<CreateGHLPipelineInput>({
      ghl_id: '',
      name: '',
      location_id: GHL_LOCATION_ID,
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await pipelinesService.createPipeline(formData);
        window.location.reload();
      } catch (error) {
        console.error('Error creating pipeline:', error);
        alert('Error al crear el pipeline');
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

  const renderEditForm = (pipeline: GHLPipeline, onClose: () => void) => {
    const [formData, setFormData] = useState<UpdateGHLPipelineInput>({
      name: pipeline.name,
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await pipelinesService.updatePipeline(pipeline.id, formData);
        onClose();
      } catch (error) {
        console.error('Error updating pipeline:', error);
        alert('Error al actualizar el pipeline');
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
      title="Pipelines"
      columns={columns}
      service={{
        getAll: (params) => pipelinesService.getAllPipelines(params),
        delete: (id) => pipelinesService.deletePipeline(id),
      }}
      renderCreateForm={renderCreateForm}
      renderEditForm={renderEditForm}
      getRowId={(row) => row.id}
      pageSize={10}
    />
  );
}

