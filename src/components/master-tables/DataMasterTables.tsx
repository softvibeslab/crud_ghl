/**
 * Data Master Tables Component
 * Main component with tabs for each entity type
 */

import { useState } from 'react';
import { Users, UsersRound, GitBranch, Calendar, CalendarClock, TrendingUp } from 'lucide-react';
import { UsersMasterTable } from './UsersMasterTable';
import { ContactsMasterTable } from './ContactsMasterTable';
import { PipelinesMasterTable } from './PipelinesMasterTable';
import { OpportunitiesMasterTable } from './OpportunitiesMasterTable';
import { CalendarsMasterTable } from './CalendarsMasterTable';
import { AppointmentsMasterTable } from './AppointmentsMasterTable';

type TabId = 'users' | 'contacts' | 'pipelines' | 'opportunities' | 'calendars' | 'appointments';

interface Tab {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const TABS: Tab[] = [
  { id: 'users', label: 'Usuarios', icon: Users },
  { id: 'contacts', label: 'Contactos', icon: UsersRound },
  { id: 'pipelines', label: 'Pipelines', icon: GitBranch },
  { id: 'opportunities', label: 'Oportunidades', icon: TrendingUp },
  { id: 'calendars', label: 'Calendarios', icon: Calendar },
  { id: 'appointments', label: 'Citas', icon: CalendarClock },
];

export function DataMasterTables() {
  const [activeTab, setActiveTab] = useState<TabId>('users');

  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-slate-700 bg-slate-800/50">
        <h2 className="text-2xl font-bold text-white mb-4">Tablas Maestras</h2>
        
        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-700 text-gray-300 hover:bg-slate-600 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'users' && <UsersMasterTable />}
        {activeTab === 'contacts' && <ContactsMasterTable />}
        {activeTab === 'pipelines' && <PipelinesMasterTable />}
        {activeTab === 'opportunities' && <OpportunitiesMasterTable />}
        {activeTab === 'calendars' && <CalendarsMasterTable />}
        {activeTab === 'appointments' && <AppointmentsMasterTable />}
      </div>
    </div>
  );
}

