/**
 * Contacts Master Table Component
 * CRUD operations for GHL contacts
 */

import { useState, useEffect } from 'react';
import { BaseMasterTable, Column } from './BaseMasterTable';
import { GHLContactsService, GHLContact, CreateGHLContactInput, UpdateGHLContactInput } from '../../lib/services/ghl-contacts-service';
import { GHLUsersService } from '../../lib/services/ghl-users-service';
import { GHL_LOCATION_ID } from '../../lib/ghl-api';

const contactsService = new GHLContactsService();
const usersService = new GHLUsersService();

export function ContactsMasterTable() {
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState<Array<{ id: string; first_name?: string; last_name?: string; email?: string }>>([]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const result = await usersService.getAll({ limit: 1000 });
      setUsers(result.data);
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const columns: Column<GHLContact>[] = [
    { key: 'ghl_id', label: 'GHL ID' },
    { key: 'name', label: 'Nombre' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Teléfono' },
    { key: 'company_name', label: 'Empresa' },
    { key: 'source', label: 'Origen' },
    {
      key: 'assigned_to',
      label: 'Asignado a',
      render: (value, row) => {
        const user = users.find(u => u.id === value);
        return user ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email || '-' : '-';
      },
    },
    {
      key: 'last_synced_at',
      label: 'Última Sincronización',
      render: (value) => value ? new Date(value).toLocaleString('es-ES') : '-',
    },
  ];

  const renderCreateForm = () => {
    const [formData, setFormData] = useState<CreateGHLContactInput>({
      ghl_id: '',
      first_name: '',
      last_name: '',
      name: '',
      email: '',
      phone: '',
      company_name: '',
      source: '',
      location_id: GHL_LOCATION_ID,
      dnd: false,
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await contactsService.create(formData);
        window.location.reload();
      } catch (error) {
        console.error('Error creating contact:', error);
        alert('Error al crear el contacto');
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
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Nombre</label>
            <input
              type="text"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Apellido</label>
            <input
              type="text"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Teléfono</label>
          <input
            type="text"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Empresa</label>
          <input
            type="text"
            value={formData.company_name}
            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Origen</label>
          <input
            type="text"
            value={formData.source}
            onChange={(e) => setFormData({ ...formData, source: e.target.value })}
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

  const renderEditForm = (contact: GHLContact, onClose: () => void) => {
    const [formData, setFormData] = useState<UpdateGHLContactInput>({
      first_name: contact.first_name || '',
      last_name: contact.last_name || '',
      name: contact.name || '',
      email: contact.email || '',
      phone: contact.phone || '',
      company_name: contact.company_name || '',
      source: contact.source || '',
      dnd: contact.dnd,
    });

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      try {
        await contactsService.update(contact.id, formData);
        onClose();
      } catch (error) {
        console.error('Error updating contact:', error);
        alert('Error al actualizar el contacto');
      } finally {
        setSaving(false);
      }
    };

    return (
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Nombre</label>
            <input
              type="text"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Apellido</label>
            <input
              type="text"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
          <input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Teléfono</label>
          <input
            type="text"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Empresa</label>
          <input
            type="text"
            value={formData.company_name}
            onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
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
      title="Contactos"
      columns={columns}
      service={contactsService}
      renderCreateForm={renderCreateForm}
      renderEditForm={renderEditForm}
      getRowId={(row) => row.id}
      pageSize={10}
    />
  );
}

