# Instrucciones para hacer Push al Repositorio

## Pasos para subir los cambios

### 1. Cambiar el remote (si es necesario)

Si el remote actual no apunta al repositorio correcto:

```bash
git remote set-url origin https://github.com/softvibeslab/crud_ghl.git
```

Verificar el remote:
```bash
git remote -v
```

### 2. Agregar todos los archivos nuevos

```bash
# Agregar archivos nuevos y modificados
git add src/components/sync/
git add src/components/master-tables/
git add src/lib/sync/
git add src/lib/services/
git add supabase/migrations/20250109*.sql
git add README.md
git add CHANGELOG.md
git add .gitignore
git add src/components/Dashboard.tsx
git add src/components/Sidebar.tsx
git add src/lib/ghl-api.ts
```

O agregar todo de una vez:
```bash
git add .
```

### 3. Hacer commit con mensaje descriptivo

```bash
git commit -m "feat: Sistema completo de sincronización GHL ↔ Supabase

- Agregar servicios de sincronización para todas las entidades
- Implementar servicios CRUD completos
- Crear componentes de dashboard (SyncManager, GHLAPIExplorer, DataMasterTables)
- Agregar 10 migraciones de Supabase para tablas maestras
- Documentación completa (README, CHANGELOG)
- Integración con GoHighLevel API v2
- Sistema de logging y manejo de errores"
```

### 4. Verificar el estado antes de push

```bash
git status
git log --oneline -5
```

### 5. Hacer push al repositorio

```bash
# Si es la primera vez o necesitas forzar
git push -u origin main

# O si ya existe la rama
git push origin main
```

### 6. Verificar en GitHub

Ve a https://github.com/softvibeslab/crud_ghl y verifica que todos los archivos se hayan subido correctamente.

## Estructura de archivos que se subirán

```
crud_ghl/
├── README.md                          # Documentación principal
├── CHANGELOG.md                       # Historial de cambios
├── .gitignore                         # Archivos ignorados
├── src/
│   ├── components/
│   │   ├── sync/
│   │   │   ├── GHLAPIExplorer.tsx
│   │   │   └── SyncManager.tsx
│   │   ├── master-tables/
│   │   │   ├── DataMasterTables.tsx
│   │   │   ├── BaseMasterTable.tsx
│   │   │   ├── UsersMasterTable.tsx
│   │   │   ├── ContactsMasterTable.tsx
│   │   │   ├── PipelinesMasterTable.tsx
│   │   │   ├── OpportunitiesMasterTable.tsx
│   │   │   ├── CalendarsMasterTable.tsx
│   │   │   └── AppointmentsMasterTable.tsx
│   │   ├── Dashboard.tsx             # Modificado
│   │   └── Sidebar.tsx                # Modificado
│   ├── lib/
│   │   ├── sync/
│   │   │   ├── sync-service.ts
│   │   │   ├── sync-users-service.ts
│   │   │   ├── sync-pipelines-service.ts
│   │   │   ├── sync-contacts-service.ts
│   │   │   ├── sync-assignments-service.ts
│   │   │   ├── sync-calendars-service.ts
│   │   │   ├── sync-appointments-service.ts
│   │   │   ├── sync-opportunities-service.ts
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   ├── ghl-users-service.ts
│   │   │   ├── ghl-contacts-service.ts
│   │   │   ├── ghl-pipelines-service.ts
│   │   │   ├── ghl-opportunities-service.ts
│   │   │   ├── ghl-calendars-service.ts
│   │   │   ├── ghl-appointments-service.ts
│   │   │   └── index.ts
│   │   └── ghl-api.ts                # Modificado
└── supabase/
    └── migrations/
        ├── 20250109000001_create_ghl_users_table.sql
        ├── 20250109000002_create_ghl_pipelines_table.sql
        ├── 20250109000003_create_ghl_pipeline_stages_table.sql
        ├── 20250109000004_create_ghl_contacts_table.sql
        ├── 20250109000005_create_ghl_contact_custom_fields_table.sql
        ├── 20250109000006_create_ghl_contact_assignments_table.sql
        ├── 20250109000007_create_ghl_calendars_table.sql
        ├── 20250109000008_create_ghl_appointments_table.sql
        ├── 20250109000009_create_ghl_opportunities_table.sql
        └── 20250109000010_create_ghl_sync_log_table.sql
```

## Notas importantes

1. **No subir archivos sensibles**: Asegúrate de que `.env` y otros archivos con información sensible estén en `.gitignore`

2. **Verificar antes de push**: Revisa `git status` para asegurarte de que solo se suban los archivos correctos

3. **Commits descriptivos**: Usa mensajes de commit claros que describan los cambios

4. **Branch protection**: Si el repositorio tiene protección de rama, puede que necesites crear un Pull Request en lugar de push directo

## Comandos rápidos (todo en uno)

```bash
# Cambiar remote
git remote set-url origin https://github.com/softvibeslab/crud_ghl.git

# Agregar todos los cambios
git add .

# Commit
git commit -m "feat: Sistema completo de sincronización GHL ↔ Supabase con CRUD y dashboard"

# Push
git push -u origin main
```

