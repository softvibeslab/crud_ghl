/**
 * Base Master Table Component
 * Reusable table component with CRUD operations
 */

import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';

export interface Column<T> {
  key: keyof T;
  label: string;
  render?: (value: any, row: T) => React.ReactNode;
}

interface BaseMasterTableProps<T> {
  title: string;
  columns: Column<T>[];
  service: {
    getAll: (params?: { limit?: number; offset?: number; search?: string }) => Promise<{ data: T[]; count: number }>;
    delete: (id: string) => Promise<void>;
    bulkDelete?: (ids: string[]) => Promise<void>;
  };
  renderCreateForm?: () => React.ReactNode;
  renderEditForm?: (item: T, onClose: () => void) => React.ReactNode;
  getRowId: (row: T) => string;
  pageSize?: number;
}

export function BaseMasterTable<T extends Record<string, any>>({
  title,
  columns,
  service,
  renderCreateForm,
  renderEditForm,
  getRowId,
  pageSize = 10,
}: BaseMasterTableProps<T>) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const totalPages = Math.ceil(totalCount / pageSize);

  useEffect(() => {
    loadData();
  }, [page, search]);

  const loadData = async () => {
    setLoading(true);
    try {
      const result = await service.getAll({
        limit: pageSize,
        offset: page * pageSize,
        search: search || undefined,
      });
      setData(result.data);
      setTotalCount(result.count);
    } catch (error) {
      console.error(`Error loading ${title}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este registro?')) return;

    setDeletingId(id);
    try {
      await service.delete(id);
      await loadData();
      setSelectedRows(new Set());
    } catch (error) {
      console.error(`Error deleting ${title}:`, error);
      alert('Error al eliminar el registro');
    } finally {
      setDeletingId(null);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedRows.size === 0) return;
    if (!confirm(`¿Estás seguro de que quieres eliminar ${selectedRows.size} registro(s)?`)) return;

    try {
      if (service.bulkDelete) {
        await service.bulkDelete(Array.from(selectedRows));
      } else {
        for (const id of selectedRows) {
          await service.delete(id);
        }
      }
      await loadData();
      setSelectedRows(new Set());
    } catch (error) {
      console.error(`Error bulk deleting ${title}:`, error);
      alert('Error al eliminar los registros');
    }
  };

  const handleSelectAll = () => {
    if (selectedRows.size === data.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(data.map(getRowId)));
    }
  };

  const handleSelectRow = (id: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-white">{title}</h3>
          <p className="text-gray-400 text-sm mt-1">
            Total: {totalCount} registro(s)
          </p>
        </div>
        <div className="flex gap-2">
          {selectedRows.size > 0 && (
            <button
              onClick={handleBulkDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              Eliminar ({selectedRows.size})
            </button>
          )}
          {renderCreateForm && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Crear
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            className="w-full pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-800 rounded-lg border border-slate-700 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-400 mx-auto mb-2" />
            <p className="text-gray-400">Cargando...</p>
          </div>
        ) : data.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-gray-400">No hay registros disponibles</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <input
                        type="checkbox"
                        checked={selectedRows.size === data.length && data.length > 0}
                        onChange={handleSelectAll}
                        className="rounded border-slate-600"
                      />
                    </th>
                    {columns.map((column) => (
                      <th
                        key={String(column.key)}
                        className="px-4 py-3 text-left text-sm font-medium text-gray-300"
                      >
                        {column.label}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-right text-sm font-medium text-gray-300">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {data.map((row) => {
                    const rowId = getRowId(row);
                    return (
                      <tr
                        key={rowId}
                        className="hover:bg-slate-700/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedRows.has(rowId)}
                            onChange={() => handleSelectRow(rowId)}
                            className="rounded border-slate-600"
                          />
                        </td>
                        {columns.map((column) => (
                          <td key={String(column.key)} className="px-4 py-3 text-sm text-gray-300">
                            {column.render
                              ? column.render(row[column.key], row)
                              : String(row[column.key] || '-')}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {renderEditForm && (
                              <button
                                onClick={() => setEditingItem(row)}
                                className="p-2 text-blue-400 hover:bg-blue-400/20 rounded-lg transition-colors"
                                title="Editar"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(rowId)}
                              disabled={deletingId === rowId}
                              className="p-2 text-red-400 hover:bg-red-400/20 rounded-lg transition-colors disabled:opacity-50"
                              title="Eliminar"
                            >
                              {deletingId === rowId ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-4 py-3 border-t border-slate-700 flex items-center justify-between">
                <div className="text-sm text-gray-400">
                  Página {page + 1} de {totalPages}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(Math.max(0, page - 1))}
                    disabled={page === 0}
                    className="p-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                    disabled={page >= totalPages - 1}
                    className="p-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Form Modal */}
      {showCreateForm && renderCreateForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xl font-bold text-white">Crear {title}</h4>
                <button
                  onClick={() => setShowCreateForm(false)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              {renderCreateForm()}
            </div>
          </div>
        </div>
      )}

      {/* Edit Form Modal */}
      {editingItem && renderEditForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-lg border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-xl font-bold text-white">Editar {title}</h4>
                <button
                  onClick={() => setEditingItem(null)}
                  className="text-gray-400 hover:text-white"
                >
                  ✕
                </button>
              </div>
              {renderEditForm(editingItem, () => {
                setEditingItem(null);
                loadData();
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

