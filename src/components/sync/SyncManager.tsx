/**
 * Sync Manager Component
 * Manages synchronization operations for all GHL entities
 */

import { useState, useEffect } from 'react';
import { RefreshCw, CheckCircle2, XCircle, Clock, Loader2 } from 'lucide-react';
import {
  SyncUsersService,
  SyncPipelinesService,
  SyncContactsService,
  SyncCalendarsService,
  SyncAppointmentsService,
  SyncOpportunitiesService,
} from '../../lib/sync';
import { GHL_LOCATION_ID } from '../../lib/ghl-api';
import { supabase } from '../../lib/supabase';

interface SyncStatus {
  entity: string;
  lastSync: string | null;
  status: 'idle' | 'syncing' | 'success' | 'error';
  recordsSynced: number;
  error?: string;
}

const ENTITIES = [
  { key: 'users', label: 'Usuarios', service: SyncUsersService },
  { key: 'pipelines', label: 'Pipelines', service: SyncPipelinesService },
  { key: 'contacts', label: 'Contactos', service: SyncContactsService },
  { key: 'calendars', label: 'Calendarios', service: SyncCalendarsService },
  { key: 'appointments', label: 'Citas', service: SyncAppointmentsService },
  { key: 'opportunities', label: 'Oportunidades', service: SyncOpportunitiesService },
];

export function SyncManager() {
  const [syncStatuses, setSyncStatuses] = useState<Record<string, SyncStatus>>({});
  const [syncingEntity, setSyncingEntity] = useState<string | null>(null);

  useEffect(() => {
    loadSyncStatuses();
  }, []);

  const loadSyncStatuses = async () => {
    const statuses: Record<string, SyncStatus> = {};

    for (const entity of ENTITIES) {
      try {
        const { data } = await supabase
          .from('ghl_sync_log')
          .select('completed_at, records_synced')
          .eq('entity_type', entity.key)
          .eq('status', 'success')
          .order('completed_at', { ascending: false })
          .limit(1)
          .single();

        statuses[entity.key] = {
          entity: entity.label,
          lastSync: data?.completed_at || null,
          status: 'idle',
          recordsSynced: data?.records_synced || 0,
        };
      } catch (error) {
        statuses[entity.key] = {
          entity: entity.label,
          lastSync: null,
          status: 'idle',
          recordsSynced: 0,
        };
      }
    }

    setSyncStatuses(statuses);
  };

  const syncEntity = async (entityKey: string, syncType: 'full' | 'incremental' = 'full') => {
    const entity = ENTITIES.find(e => e.key === entityKey);
    if (!entity) return;

    setSyncingEntity(entityKey);
    setSyncStatuses(prev => ({
      ...prev,
      [entityKey]: {
        ...prev[entityKey],
        status: 'syncing',
      },
    }));

    try {
      const service = new entity.service(GHL_LOCATION_ID);
      const result = await service.sync(syncType);

      setSyncStatuses(prev => ({
        ...prev,
        [entityKey]: {
          ...prev[entityKey],
          status: result.success ? 'success' : 'error',
          recordsSynced: result.recordsSynced,
          error: result.errors.length > 0 ? result.errors[0] : undefined,
          lastSync: new Date().toISOString(),
        },
      }));

      // Reload sync statuses after a delay
      setTimeout(() => {
        loadSyncStatuses();
      }, 1000);
    } catch (error) {
      setSyncStatuses(prev => ({
        ...prev,
        [entityKey]: {
          ...prev[entityKey],
          status: 'error',
          error: error instanceof Error ? error.message : 'Error desconocido',
        },
      }));
    } finally {
      setSyncingEntity(null);
    }
  };

  const syncAll = async () => {
    for (const entity of ENTITIES) {
      await syncEntity(entity.key, 'full');
      // Wait a bit between syncs to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Nunca';
    const date = new Date(dateString);
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Gestor de Sincronización</h2>
          <p className="text-gray-400">
            Sincroniza datos de GoHighLevel con Supabase
          </p>
        </div>
        <button
          onClick={syncAll}
          disabled={syncingEntity !== null}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 text-white rounded-lg flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${syncingEntity ? 'animate-spin' : ''}`} />
          Sincronizar Todo
        </button>
      </div>

      <div className="grid gap-4">
        {ENTITIES.map(entity => {
          const status = syncStatuses[entity.key] || {
            entity: entity.label,
            lastSync: null,
            status: 'idle' as const,
            recordsSynced: 0,
          };

          const isSyncing = syncingEntity === entity.key;

          return (
            <div
              key={entity.key}
              className="bg-slate-800 rounded-lg p-4 border border-slate-700"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-white">{status.entity}</h3>
                    {status.status === 'syncing' && (
                      <Loader2 className="w-5 h-5 text-blue-400 animate-spin" />
                    )}
                    {status.status === 'success' && (
                      <CheckCircle2 className="w-5 h-5 text-green-400" />
                    )}
                    {status.status === 'error' && (
                      <XCircle className="w-5 h-5 text-red-400" />
                    )}
                    {status.status === 'idle' && (
                      <Clock className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                  <div className="text-sm text-gray-400 space-y-1">
                    <div>Última sincronización: {formatDate(status.lastSync)}</div>
                    <div>Registros sincronizados: {status.recordsSynced}</div>
                    {status.error && (
                      <div className="text-red-400">Error: {status.error}</div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => syncEntity(entity.key, 'full')}
                    disabled={isSyncing}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 text-white rounded-lg text-sm"
                  >
                    {isSyncing ? 'Sincronizando...' : 'Sincronizar'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

