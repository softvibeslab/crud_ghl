/**
 * GHL API Explorer Component
 * Displays all available GoHighLevel APIs and their status
 */

import { useState } from 'react';
import { CheckCircle2, XCircle, Loader2, ExternalLink } from 'lucide-react';

interface APIEndpoint {
  name: string;
  category: string;
  method: string;
  endpoint: string;
  description: string;
  available: boolean;
  testing?: boolean;
}

const API_ENDPOINTS: APIEndpoint[] = [
  // Contacts
  {
    name: 'Get Contacts',
    category: 'Contacts',
    method: 'GET',
    endpoint: '/contacts/',
    description: 'Retrieve a list of contacts',
    available: true,
  },
  {
    name: 'Get Contact',
    category: 'Contacts',
    method: 'GET',
    endpoint: '/contacts/:contactId',
    description: 'Retrieve a specific contact',
    available: true,
  },
  {
    name: 'Create Contact',
    category: 'Contacts',
    method: 'POST',
    endpoint: '/contacts/',
    description: 'Create a new contact',
    available: true,
  },
  {
    name: 'Update Contact',
    category: 'Contacts',
    method: 'PUT',
    endpoint: '/contacts/:contactId',
    description: 'Update an existing contact',
    available: true,
  },
  // Users
  {
    name: 'Get Users',
    category: 'Users',
    method: 'GET',
    endpoint: '/users/',
    description: 'Retrieve a list of users',
    available: true,
  },
  {
    name: 'Get User',
    category: 'Users',
    method: 'GET',
    endpoint: '/users/:userId',
    description: 'Retrieve a specific user',
    available: true,
  },
  // Pipelines
  {
    name: 'Get Pipelines',
    category: 'Pipelines',
    method: 'GET',
    endpoint: '/opportunities/pipelines',
    description: 'Retrieve all pipelines and stages',
    available: true,
  },
  // Opportunities
  {
    name: 'Search Opportunities',
    category: 'Opportunities',
    method: 'GET',
    endpoint: '/opportunities/search',
    description: 'Search for opportunities',
    available: true,
  },
  {
    name: 'Get Opportunity',
    category: 'Opportunities',
    method: 'GET',
    endpoint: '/opportunities/:id',
    description: 'Retrieve a specific opportunity',
    available: true,
  },
  {
    name: 'Create Opportunity',
    category: 'Opportunities',
    method: 'POST',
    endpoint: '/opportunities',
    description: 'Create a new opportunity',
    available: true,
  },
  {
    name: 'Update Opportunity',
    category: 'Opportunities',
    method: 'PUT',
    endpoint: '/opportunities/:id',
    description: 'Update an existing opportunity',
    available: true,
  },
  // Calendars
  {
    name: 'Get Calendars',
    category: 'Calendars',
    method: 'GET',
    endpoint: '/calendars/',
    description: 'Retrieve a list of calendars',
    available: true,
  },
  {
    name: 'Get Calendar',
    category: 'Calendars',
    method: 'GET',
    endpoint: '/calendars/:calendarId',
    description: 'Retrieve a specific calendar',
    available: true,
  },
  // Appointments
  {
    name: 'Get Appointments',
    category: 'Appointments',
    method: 'GET',
    endpoint: '/calendars/events/appointments',
    description: 'Retrieve appointments',
    available: true,
  },
  {
    name: 'Create Appointment',
    category: 'Appointments',
    method: 'POST',
    endpoint: '/calendars/events/appointments',
    description: 'Create a new appointment',
    available: true,
  },
  {
    name: 'Update Appointment',
    category: 'Appointments',
    method: 'PUT',
    endpoint: '/calendars/events/appointments/:eventId',
    description: 'Update an existing appointment',
    available: true,
  },
];

export function GHLAPIExplorer() {
  const [testingEndpoint, setTestingEndpoint] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; message: string }>>({});

  const categories = Array.from(new Set(API_ENDPOINTS.map(api => api.category)));

  const testEndpoint = async (endpoint: APIEndpoint) => {
    setTestingEndpoint(endpoint.endpoint);
    
    try {
      // Simple test - just check if we can make a request
      const response = await fetch(`https://services.leadconnectorhq.com${endpoint.endpoint}`, {
        method: endpoint.method,
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_GHL_ACCESS_TOKEN || ''}`,
          'Version': '2021-07-28',
        },
      });

      const success = response.ok || response.status === 401; // 401 means endpoint exists but needs auth
      
      setTestResults({
        ...testResults,
        [endpoint.endpoint]: {
          success,
          message: success 
            ? 'Endpoint disponible' 
            : `Error: ${response.status} ${response.statusText}`,
        },
      });
    } catch (error) {
      setTestResults({
        ...testResults,
        [endpoint.endpoint]: {
          success: false,
          message: error instanceof Error ? error.message : 'Error desconocido',
        },
      });
    } finally {
      setTestingEndpoint(null);
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-2">Explorador de APIs de GoHighLevel</h2>
        <p className="text-gray-400">
          Visualiza todas las APIs disponibles y prueba su conectividad
        </p>
      </div>

      {categories.map(category => (
        <div key={category} className="mb-8">
          <h3 className="text-xl font-semibold text-white mb-4">{category}</h3>
          <div className="grid gap-4">
            {API_ENDPOINTS.filter(api => api.category === category).map(api => (
              <div
                key={api.endpoint}
                className="bg-slate-800 rounded-lg p-4 border border-slate-700"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className={`px-2 py-1 rounded text-xs font-mono ${
                        api.method === 'GET' ? 'bg-blue-500/20 text-blue-300' :
                        api.method === 'POST' ? 'bg-green-500/20 text-green-300' :
                        api.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-300' :
                        'bg-red-500/20 text-red-300'
                      }`}>
                        {api.method}
                      </span>
                      <span className="text-white font-mono text-sm">{api.endpoint}</span>
                      {api.available ? (
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-400" />
                      )}
                    </div>
                    <p className="text-gray-400 text-sm">{api.description}</p>
                    {testResults[api.endpoint] && (
                      <div className={`mt-2 text-sm ${
                        testResults[api.endpoint].success ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {testResults[api.endpoint].message}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => testEndpoint(api)}
                    disabled={testingEndpoint === api.endpoint}
                    className="ml-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:opacity-50 text-white rounded-lg text-sm flex items-center gap-2"
                  >
                    {testingEndpoint === api.endpoint ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Probando...
                      </>
                    ) : (
                      <>
                        <ExternalLink className="w-4 h-4" />
                        Probar
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

