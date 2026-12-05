# Reto 3.10: Incident Command & FinOps Center (Lienzo en Blanco)

> **Objetivo:** Dominar a la primera —y escribiendo **todos los componentes desde cero**— los patrones avanzados donde suelen aparecer trampas sutiles de React:
> 1. **`React.Children` + `isValidElement` + `cloneElement`** con **fallback defensivo derivado durante el render** (CERO `useEffect`).
> 2. **`useTransition` + `Suspense`** manteniendo el panel anterior visible mientras carga el nuevo, e indicando `⏳ Cargando...` en la pestaña clickeada **sin leer `useRef` en el render**.
> 3. **`useOptimistic` con Upsert/Deduplicación** (soportando tanto *Crear* como *Reintentar* y acciones urgentes externas) + `startTransition` después de `await`.
> 4. **`useCallback` con 0 dependencias cambiantes + `React.memo`** (auditado con contador visual `Renders: N`).
> 5. **`useDeferredValue` + `useMemo` case-insensitive** con métricas completas en una sola operación.

---

## 🎯 El Escenario

Debes construir desde cero el **Incident Command & FinOps Center** de una plataforma Cloud. En [`Problem.tsx`](./Problem.tsx) tienes un lienzo completamente en blanco y en [`api.ts`](./api.ts) ya cuentas con los tipos, los 2,500 registros financieros y las funciones asíncronas listas para importar.

Tu componente raíz `export function Problem()` debe incluir un botón para activar/ocultar el modo de emergencia (`showWarRoom`) y renderizar una estructura declarativa como esta:

```tsx
<CommandDeck defaultView="incidents">
  <DeckView id="incidents" label="Cola de Incidentes" badge="Optimistic">
    <IncidentQueueView />
  </DeckView>

  <DeckView id="finops" label="Explorador FinOps" badge="2,500 costos">
    <CloudCostExplorer />
  </DeckView>

  <DeckView id="health" label="Salud del Cluster" badge="Suspense Async">
    <ClusterHealthView />
  </DeckView>

  {/* Vista condicional para probar el fallback defensivo SIN useEffect */}
  {showWarRoom && (
    <DeckView id="war-room" label="🚨 War Room" badge="SEV-1">
      <WarRoomPanel />
    </DeckView>
  )}
</CommandDeck>
```

---

## 📋 Requerimientos y Criterios de Aceptación

### 1. `<CommandDeck>` y `<DeckView>` (`React.Children` + Fallback Derivado)
- [ ] **Filtrado seguro (`React.isValidElement`):** Limpiar los hijos con `React.Children.toArray(children).filter(React.isValidElement)` para soportar condicionales (`{showWarRoom && <DeckView ... />}`) sin romper el conteo ni las keys.
- [ ] **🛡️ Edge Case Obligatorio (Fallback Defensivo SIN `useEffect`):**
  - Si el usuario selecciona la pestaña `"war-room"` y luego presiona el botón **"Ocultar War Room"**, la vista activa debe regresar inmediatamente a la primera pestaña válida (`validViews[0]?.props.id`).
  - **Restricción:** **NO uses `useEffect`** para corregir el estado (evita doble render y frames en blanco). Calcúlalo como **estado derivado durante el render** (`effectiveActiveId`).
- [ ] **Primera Pasada (`role="tablist"`):**
  - Renderizar un contenedor `<div role="tablist">` con un `<button role="tab">` por cada `<DeckView>` válido.
  - Extraer `id`, `label` y `badge` desde `child.props`.
  - Conectar atributos ARIA completos: `id={`tab-${id}`}`, `aria-selected={isActive}` y `aria-controls={`panel-${id}`}`.
- [ ] **Segunda Pasada (`React.cloneElement` + `<Suspense>` compartido):**
  - Envolver el área donde se renderizan los paneles en un `<Suspense fallback={<DeckSkeleton />}>` **dentro de `<CommandDeck>`** (al estar fuera de cada `<DeckView>` individual, `useTransition` podrá retener la vista anterior visible durante los 1.5s que tarda `"health"` en cargar, en vez de mostrar el skeleton de golpe).
  - Usar `React.cloneElement` para inyectar a cada `<DeckView>`:
    - `isActive: id === effectiveActiveId`
    - `positionLabel: `Vista ${index + 1} de ${validViews.length}``
  - `<DeckView>` solo debe renderizar su contenido si `isActive === true`, dentro de `<div role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`}>`, mostrando el `positionLabel` en una esquina o encabezado.

---

### 2. Navegación Concurrente (`useTransition` + Indicador Puro)
- [ ] Al hacer clic en una pestaña dentro de `<CommandDeck>`, envolver el cambio de vista en `startTransition`.
- [ ] **Indicador en el botón clickeado (PROHIBIDO leer `ref.current` en render):**
  - Mientras `isPending` sea `true` (por ejemplo, los 1.5s al navegar por primera vez a `"Salud del Cluster"`), el botón de la pestaña recién clickeada debe mostrar `⏳ Cargando...` y el panel actual debe atenuarse (`opacity: 0.6`).
  - Usa `useOptimistic(effectiveActiveId)` o un `useState` urgente separado para saber qué pestaña se clickeó de forma 100% pura.

---

### 3. Mutaciones Optimistas con Deduplicación/Upsert y Memoización (`<IncidentQueueView>` y `<IncidentCard>`)
Importa `initialIncidents`, `mockMitigateIncident` e `IncidentItem` desde [`./api`](./api.ts). Observa que `inc-2` inicia con `status: 'FAILED'`.

- [ ] **Tres controles de prueba:**
  1. Botón **"🚨 Nuevo Incidente"**: Crea un nuevo incidente y lo envía a `mockMitigateIncident` (1.2s).
  2. Botón **"🔄 Reintentar"** dentro de cada `<IncidentCard>` cuyo `status === 'FAILED'`: vuelve a intentar mitigar ese incidente existente (`onRetry(incident)` o `onRetry(incident.id)`).
  3. Botón **"🗑️ Limpiar Resueltos"** (actualización **urgente** fuera de `startTransition` que filtra los `'RESOLVED'`): te servirá para disparar un *rebase* en vivo mientras otro incidente se está mitigando.
- [ ] **`useOptimistic` con Upsert / Deduplicación real:**
  - Al crear un incidente nuevo o reintentar `inc-2`, debe reflejarse **al instante** con `status: 'MITIGATING'` (`⏳ Mitigando...`).
  - Tu reductor de `useOptimistic` **debe verificar si el `id` ya existe en `current`**:
    - Si ya existe (caso *"Reintentar"* `inc-2` o caso *rebase*), reemplázalo en su posición con `.map(...)` (sin duplicar elementos ni retroceder uno que ya esté `'RESOLVED'`).
    - Si no existe, agrégalo al final (`[...current, optimisticItem]`).
  - **Cero errores en consola** de `Encountered two children with the same key` en cualquiera de los 3 flujos.
- [ ] **Transición después de `await`:**
  - Cuando `await mockMitigateIncident(...)` resuelva, envuelve la actualización `setIncidents(...)` en `startTransition(() => ...)` aplicando también upsert (actualizar si el `id` ya existía en `prev`, o concatenar si es nuevo).
- [ ] **`useCallback` estable (`[]`) + `React.memo` con Contador de Renders:**
  - `<IncidentCard>` debe estar envuelto en `React.memo` e incluir un badge visual `Renders: N` (con `useRef(0)`).
  - Estabiliza el callback pasado a `<IncidentCard>` con `useCallback` **sin depender de `incidents` ni `incidents.length`** (usa `useRef` para el contador de IDs nuevos).
  - **Criterio de éxito:** Al crear un nuevo incidente (y cuando llega la respuesta 1.2s después), el contador `Renders:` de `inc-1` e `inc-3` **NO debe subir**.

---

### 4. Filtrado Diferido Case-Insensitive y Estadísticas Completas (`<CloudCostExplorer>` y `<CostRecordRow>`)
Importa `mockCloudCosts` y `CloudCostRecord` desde [`./api`](./api.ts) (2,500 registros).

- [ ] Estado urgente `searchQuery` conectado al `<input>` y estado diferido `deferredQuery = useDeferredValue(searchQuery)`.
- [ ] Indicador visual cuando `searchQuery !== deferredQuery` (ej. `opacity: 0.6` y texto `⏳ Recalculando...`).
- [ ] **Búsqueda Case-Insensitive real:**
  - Normaliza `const normalized = deferredQuery.trim().toLowerCase()` antes de comparar contra `provider`, `environment`, `category` y `resourceName` (todos en minúsculas). Escribir `"AWS"`, `"aws"` o `"Prod"` debe arrojar exactamente los mismos resultados.
- [ ] **Un solo `useMemo` con las 4 salidas requeridas:**
  - `records`: arreglo filtrado.
  - `totalFound`: total de registros que coinciden (`records.length`).
  - `anomaliesCount`: cuántos registros filtrados tienen `isAnomaly === true`.
  - `averageCost`: promedio de `costUsd` de los registros filtrados (cuidando el caso `records.length === 0` para no mostrar `NaN`!).
- [ ] `<CostRecordRow>` envuelto en `React.memo` (puedes renderizar los primeros 150 o todos los filtrados para sentir de verdad el peso de `useDeferredValue`).

---

### 5. Telemetría Suspendida con React 19 (`<ClusterHealthView>`)
Importa `getClusterHealthPromise` desde [`./api`](./api.ts).

- [ ] Consume los datos directamente con `const report = use(getClusterHealthPromise())`.
- [ ] Muestra las 5 propiedades del reporte (`region`, `healthyPods`, `p99Latency`, `activeAlerts`, `monthlyBurnRate`).

---

## 🛠️ Referencia Rápida de `./api.ts`

```ts
import {
  initialIncidents,       // IncidentItem[] (incluye 'inc-2' en estado 'FAILED')
  mockMitigateIncident,   // (incident: IncidentItem) => Promise<IncidentItem> (~1.2s)
  mockCloudCosts,         // CloudCostRecord[] (2,500 registros)
  getClusterHealthPromise,// (cacheKey?: string) => Promise<ClusterHealthReport> (~1.5s)
  type IncidentItem,
  type IncidentStatus,
  type CloudCostRecord,
  type ClusterHealthReport,
} from './api';
```

## 📁 Archivo para Trabajar
- Edita desde cero: [`src/topics/03-component-composition/08-incident-command-center/Problem.tsx`](./Problem.tsx)
