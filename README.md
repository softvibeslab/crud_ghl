# Dashboard de Sincronización GHL ↔ Supabase

Sistema completo de sincronización y gestión de datos entre GoHighLevel (GHL) y Supabase, con dashboard interactivo para visualizar, sincronizar y gestionar todas las entidades principales.

## 🚀 Características

### ✨ Funcionalidades Principales

- **Sincronización Bidireccional**: Sincroniza datos de GHL a Supabase con soporte para sincronización completa e incremental
- **Gestión CRUD Completa**: Tablas maestras con operaciones Create, Read, Update, Delete para todas las entidades
- **Explorador de APIs**: Visualiza y prueba todas las APIs disponibles de GoHighLevel
- **Gestor de Sincronización**: Interfaz para gestionar sincronizaciones manuales y automáticas
- **Logging Completo**: Registro detallado de todas las operaciones de sincronización

### 📊 Entidades Sincronizadas

- **Usuarios** (`ghl_users`) - Usuarios de GoHighLevel
- **Contactos** (`ghl_contacts`) - Leads y contactos con campos personalizados
- **Pipelines** (`ghl_pipelines`) - Pipelines de ventas
- **Etapas** (`ghl_pipeline_stages`) - Etapas dentro de cada pipeline
- **Oportunidades** (`ghl_opportunities`) - Oportunidades de venta
- **Calendarios** (`ghl_calendars`) - Calendarios de GHL
- **Citas** (`ghl_appointments`) - Citas y eventos de calendario
- **Asignaciones** (`ghl_contact_assignments`) - Historial de asignaciones de contactos
- **Campos Personalizados** (`ghl_contact_custom_fields`) - Atributos personalizados de contactos

## 📋 Requisitos Previos

- Node.js 18+ y npm
- Cuenta de Supabase (proyecto configurado)
- Token de acceso de GoHighLevel API
- Location ID de GoHighLevel

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/softvibeslab/crud_ghl.git
cd crud_ghl
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
# GoHighLevel API
VITE_GHL_ACCESS_TOKEN=tu_token_de_acceso_ghl
VITE_GHL_LOCATION_ID=tu_location_id_ghl

# Supabase
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_anonima_supabase
```

### 4. Aplicar migraciones de Supabase

Las migraciones están en `supabase/migrations/`. Aplícalas en tu proyecto de Supabase:

```bash
# Si usas Supabase CLI local
supabase db reset

# O aplica las migraciones manualmente desde el dashboard de Supabase
```

**Migraciones incluidas:**
- `20250109000001_create_ghl_users_table.sql`
- `20250109000002_create_ghl_pipelines_table.sql`
- `20250109000003_create_ghl_pipeline_stages_table.sql`
- `20250109000004_create_ghl_contacts_table.sql`
- `20250109000005_create_ghl_contact_custom_fields_table.sql`
- `20250109000006_create_ghl_contact_assignments_table.sql`
- `20250109000007_create_ghl_calendars_table.sql`
- `20250109000008_create_ghl_appointments_table.sql`
- `20250109000009_create_ghl_opportunities_table.sql`
- `20250109000010_create_ghl_sync_log_table.sql`

### 5. Ejecutar en desarrollo

```bash
npm run dev
```

El dashboard estará disponible en `http://localhost:5173`

## 📚 Estructura del Proyecto

```
crud_ghl/
├── src/
│   ├── components/
│   │   ├── sync/
│   │   │   ├── GHLAPIExplorer.tsx      # Explorador de APIs de GHL
│   │   │   └── SyncManager.tsx         # Gestor de sincronizaciones
│   │   ├── master-tables/
│   │   │   ├── DataMasterTables.tsx    # Componente principal con tabs
│   │   │   ├── BaseMasterTable.tsx     # Componente base reutilizable
│   │   │   ├── UsersMasterTable.tsx    # CRUD de usuarios
│   │   │   ├── ContactsMasterTable.tsx # CRUD de contactos
│   │   │   ├── PipelinesMasterTable.tsx # CRUD de pipelines
│   │   │   ├── OpportunitiesMasterTable.tsx # CRUD de oportunidades
│   │   │   ├── CalendarsMasterTable.tsx # CRUD de calendarios
│   │   │   └── AppointmentsMasterTable.tsx # CRUD de citas
│   │   └── ...
│   ├── lib/
│   │   ├── sync/
│   │   │   ├── sync-service.ts         # Servicio base de sincronización
│   │   │   ├── sync-users-service.ts   # Sincronización de usuarios
│   │   │   ├── sync-pipelines-service.ts # Sincronización de pipelines
│   │   │   ├── sync-contacts-service.ts # Sincronización de contactos
│   │   │   ├── sync-assignments-service.ts # Sincronización de asignaciones
│   │   │   ├── sync-calendars-service.ts # Sincronización de calendarios
│   │   │   ├── sync-appointments-service.ts # Sincronización de citas
│   │   │   └── sync-opportunities-service.ts # Sincronización de oportunidades
│   │   ├── services/
│   │   │   ├── ghl-users-service.ts    # CRUD de usuarios
│   │   │   ├── ghl-contacts-service.ts # CRUD de contactos
│   │   │   ├── ghl-pipelines-service.ts # CRUD de pipelines
│   │   │   ├── ghl-opportunities-service.ts # CRUD de oportunidades
│   │   │   ├── ghl-calendars-service.ts # CRUD de calendarios
│   │   │   └── ghl-appointments-service.ts # CRUD de citas
│   │   ├── ghl-api.ts                  # Cliente API de GoHighLevel
│   │   └── supabase.ts                 # Cliente de Supabase
│   └── ...
├── supabase/
│   └── migrations/                     # Migraciones de base de datos
└── ...
```

## 🎯 Uso del Dashboard

### Sincronización Manual

1. **Accede al Gestor de Sincronización**:
   - Ve a "Sincronización GHL" en el sidebar
   - Selecciona "Gestor de Sincronización"

2. **Sincroniza Entidades**:
   - Haz clic en "Sincronizar" en cualquier entidad para sincronización individual
   - Usa "Sincronizar Todo" para sincronizar todas las entidades

3. **Revisa el Estado**:
   - Última sincronización
   - Registros sincronizados
   - Errores si los hay

### Gestión CRUD

1. **Accede a Tablas Maestras**:
   - Ve a "Tablas Maestras" en el sidebar
   - Selecciona la entidad que quieres gestionar

2. **Operaciones Disponibles**:
   - **Crear**: Botón "Crear" para agregar nuevos registros
   - **Leer**: Tabla con paginación y búsqueda
   - **Actualizar**: Botón de editar en cada fila
   - **Eliminar**: Botón de eliminar individual o selección múltiple

3. **Búsqueda y Filtros**:
   - Usa el campo de búsqueda para filtrar registros
   - Navega entre páginas con los controles de paginación

### Explorador de APIs

1. **Accede al Explorador**:
   - Ve a "Sincronización GHL" → "Explorador de APIs"

2. **Prueba Endpoints**:
   - Visualiza todas las APIs disponibles organizadas por categoría
   - Haz clic en "Probar" para verificar conectividad

## 🔧 Servicios de Sincronización

### Servicio Base

`BaseSyncService` proporciona funcionalidad común:
- Logging de sincronizaciones
- Manejo de errores y reintentos
- Rate limiting
- Tracking de última sincronización

### Servicios Específicos

Cada servicio extiende `BaseSyncService`:
- `SyncUsersService` - Sincroniza usuarios de GHL
- `SyncPipelinesService` - Sincroniza pipelines y stages
- `SyncContactsService` - Sincroniza contactos, custom fields y asignaciones
- `SyncCalendarsService` - Sincroniza calendarios
- `SyncAppointmentsService` - Sincroniza citas
- `SyncOpportunitiesService` - Sincroniza oportunidades

### Tipos de Sincronización

- **Full Sync**: Sincronización completa de todos los registros
- **Incremental Sync**: Solo registros modificados desde última sincronización (próximamente)
- **Webhook Sync**: Sincronización en tiempo real mediante webhooks (próximamente)

## 📊 Servicios CRUD

Cada servicio CRUD proporciona:

```typescript
// Ejemplo: GHLUsersService
const usersService = new GHLUsersService();

// Listar con paginación y búsqueda
const { data, count } = await usersService.getAll({
  limit: 10,
  offset: 0,
  search: 'john'
});

// Obtener por ID
const user = await usersService.getById('uuid');

// Crear
const newUser = await usersService.create({
  ghl_id: 'ghl_123',
  first_name: 'John',
  last_name: 'Doe',
  email: 'john@example.com'
});

// Actualizar
const updated = await usersService.update('uuid', {
  first_name: 'Jane'
});

// Eliminar
await usersService.delete('uuid');

// Eliminación masiva
await usersService.bulkDelete(['uuid1', 'uuid2']);
```

## 🗄️ Estructura de Base de Datos

### Tablas Principales

- **ghl_users**: Usuarios de GoHighLevel
- **ghl_contacts**: Contactos/Leads
- **ghl_contact_custom_fields**: Campos personalizados de contactos
- **ghl_contact_assignments**: Historial de asignaciones
- **ghl_pipelines**: Pipelines de ventas
- **ghl_pipeline_stages**: Etapas de pipelines
- **ghl_opportunities**: Oportunidades de venta
- **ghl_calendars**: Calendarios
- **ghl_appointments**: Citas/Eventos
- **ghl_sync_log**: Log de sincronizaciones

### Relaciones

- `ghl_pipeline_stages.pipeline_id` → `ghl_pipelines.id`
- `ghl_contacts.assigned_to` → `ghl_users.id`
- `ghl_contact_custom_fields.contact_id` → `ghl_contacts.id`
- `ghl_contact_assignments.contact_id` → `ghl_contacts.id`
- `ghl_contact_assignments.user_id` → `ghl_users.id`
- `ghl_appointments.calendar_id` → `ghl_calendars.id`
- `ghl_appointments.contact_id` → `ghl_contacts.id`
- `ghl_opportunities.contact_id` → `ghl_contacts.id`
- `ghl_opportunities.pipeline_id` → `ghl_pipelines.id`
- `ghl_opportunities.pipeline_stage_id` → `ghl_pipeline_stages.id`

## 🔐 Seguridad

- **Row Level Security (RLS)**: Habilitado en todas las tablas
- **Políticas de Acceso**: Configuradas para acceso anónimo y autenticado
- **Validación**: Validación de datos en cliente y servidor
- **Rate Limiting**: Protección contra abuso de API

## 🚧 Próximas Mejoras

- [ ] Sincronización automática programada (cron jobs)
- [ ] Webhooks para sincronización en tiempo real
- [ ] Exportación de datos a CSV/Excel
- [ ] Filtros avanzados en tablas
- [ ] Dashboard de métricas de sincronización
- [ ] Historial de cambios (audit log)
- [ ] Sincronización bidireccional (Supabase → GHL)

## 📝 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo

# Producción
npm run build        # Construye para producción
npm run preview      # Previsualiza build de producción

# Calidad de código
npm run lint         # Ejecuta ESLint
npm run typecheck    # Verifica tipos de TypeScript
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto es privado y propiedad de SoftvibesLab.

## 👥 Autores

- **SoftvibesLab** - Desarrollo inicial

## 🙏 Agradecimientos

- GoHighLevel por su API completa
- Supabase por su excelente plataforma de backend
- La comunidad de React y TypeScript

---

**Nota**: Asegúrate de mantener tus tokens de API seguros y nunca los subas al repositorio. Usa variables de entorno para toda la configuración sensible.

