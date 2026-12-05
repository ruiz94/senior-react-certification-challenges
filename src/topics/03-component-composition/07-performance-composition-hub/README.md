# Reto 3.9: Enterprise Operations & Performance Workspace

> **Objetivo:** Construir una arquitectura completa de espacio de trabajo declarativo que integre la manipulación avanzada de hijos (**`React.Children`**, **`React.isValidElement`**, **`React.cloneElement`**) con los pilares modernos de optimización y concurrencia (**`useMemo`**, **`useCallback`**, **`React.memo`**, **`useTransition`**, **`useDeferredValue`**, **`useOptimistic`**, y **`Suspense`**).

---

## 🎯 El Escenario

Estás construyendo el centro de control operativo (**Enterprise Mission Control**) para una plataforma Cloud. El componente principal `<WorkspaceManager>` debe exponer una API completamente declarativa para que otros equipos puedan registrar paneles de control con distintos tipos de cargas de trabajo.

La estructura JSX que tu solución debe soportar es:

```tsx
<WorkspaceManager defaultPanel="releases">
  {/* Panel 1: useOptimistic + useCallback + React.memo */}
  <WorkspacePanel id="releases" title="Release Pipeline" badge="Optimistic">
    <OptimisticReleaseFeed />
  </WorkspacePanel>

  {/* Panel 2: useDeferredValue + useMemo + React.memo */}
  <WorkspacePanel id="audit" title="Audit Telemetry" badge="3,000 logs">
    <AuditLogExplorer />
  </WorkspacePanel>

  {/* Panel 3: Suspense + React 19 use(promise) */}
  <WorkspacePanel id="metrics" title="Live Metrics" badge="Suspense Async">
    <Suspense fallback={<MetricsSkeleton />}>
      <LiveMetricsPanel />
    </Suspense>
  </WorkspacePanel>

  {/* Panel condicional: validación defensiva de nodos hijos */}
  {showDebugPanel && (
    <WorkspacePanel id="debug" title="Debug Engine" badge="Experimental">
      <DebugPanel />
    </WorkspacePanel>
  )}
</WorkspaceManager>
```

---

## 📋 Requerimientos y Criterios de Aceptación

### 1. Arquitectura de Composición con `React.Children`
* [ ] **Validación Defensiva (`React.isValidElement`):** Filtrar cualquier nodo que no sea un elemento React válido (`false`, `null`, `undefined`, números o strings sueltos). El soporte para paneles condicionales (`{showDebugPanel && <WorkspacePanel />}`) debe funcionar sin errores ni huecos visuales.
* [ ] **Primera Pasada (Navegación Dinámica):**
  * Usar `React.Children.toArray` o `React.Children.map` para extraer las props de cada panel (`child.props.id`, `child.props.title`, `child.props.badge`).
  * Generar dinámicamente una barra superior de navegación con botones para cada panel.
  * Accesibilidad: cada botón debe tener `role="tab"`, `aria-selected={isActive}`, y `id={`tab-${id}`}`.
* [ ] **Segunda Pasada (Inyección e Identificación con `React.cloneElement`):**
  * Inyectar a los hijos `<WorkspacePanel>` las props calculadas: `{ isActive: child.props.id === activePanel, totalPanels }`.
  * `<WorkspacePanel>` solo debe renderizar su contenido cuando `isActive` sea `true`.

---

### 2. Transiciones Concurrentes (`useTransition`)
* [ ] El cambio de panel activo dentro de `<WorkspaceManager>` debe ejecutarse dentro de:
  ```tsx
  startTransition(() => {
    setActivePanel(nextPanelId);
  });
  ```
* [ ] **No congelar la UI:** Al cambiar entre paneles, la aplicación debe responder inmediatamente.
* [ ] **Feedback visual `isPending`:** Mientras la transición esté pendiente (especialmente al navegar al panel con `Suspense`), el contenedor debe mostrar un indicador sutil (ej. opacidad reducida o un badge `⏳ Cambiando de vista...`) sin desmontar abruptamente el panel anterior.

---

### 3. Mutaciones Optimistas y Memoización (`useOptimistic`, `useCallback`, `React.memo`)
En el componente `<OptimisticReleaseFeed>`:
* [ ] Manejar una lista de versiones de software (releases) con estados: `'DEPLOYED' | 'PENDING'`.
* [ ] **`useOptimistic`:** Al presionar "Lanzar Nuevo Release" o "Desplegar", la nueva versión debe aparecer **inmediatamente** en la lista con un indicador `[⏳ Desplegando en la nube...]` antes de que la promesa asíncrona simulada (`mockDeployRelease`, 1.2s) se complete.
* [ ] **`useCallback`:** Estabilizar las funciones de acción (`onDeploy`, `onRollback`) para que no cambien de referencia en cada render.
* [ ] **`React.memo` & Auditoría de Render:**
  * El componente `<ReleaseItemCard>` debe estar envuelto en `React.memo`.
  * Debe incluir un contador visual de renders (`Renders: N`) mediante `useRef`.
  * **Criterio de éxito:** Agregar o desplegar un release **NO** debe re-renderizar los otros releases ya desplegados.

---

### 4. Filtrado Pesado y Valores Diferidos (`useDeferredValue`, `useMemo`, `React.memo`)
En el componente `<AuditLogExplorer>`:
* [ ] Recibe un dataset masivo de **3,000 registros** de log (`mockAuditLogs`).
* [ ] El input de búsqueda actualiza un estado urgente `searchQuery` en cada pulsación de tecla.
* [ ] Usar `const deferredQuery = useDeferredValue(searchQuery)`.
* [ ] **`useMemo` para cálculo pesado:**
  * Filtrar los 3,000 registros según `deferredQuery`.
  * Calcular estadísticas agregadas (ej. total de errores `CRITICAL`, alertas `WARNING`, y tiempo promedio).
* [ ] **Indicador de Stale:** Cuando `deferredQuery !== searchQuery`, mostrar un indicador visual (ej. `opacity: 0.6` o badge `⏳ Sincronizando registros...`).
* [ ] **`React.memo`:** Las filas del log (`<AuditLogRow>`) deben estar memoizadas.

---

### 5. Carga Asíncrona Suspendida (`Suspense` + `use(promise)`)
En el componente `<LiveMetricsPanel>`:
* [ ] Consumir la función `getLiveMetricsPromise()` que simula una consulta de red de 1.5s.
* [ ] Utilizar la API nativa de React 19: `const data = use(metricsPromise)`.
* [ ] Envolver el panel en `<Suspense fallback={<MetricsSkeleton />}>`.
* [ ] **Comportamiento Concurrente:** Al combinarse con el `useTransition` del paso 2, el usuario puede alternar a este panel sin que la aplicación se congele y sin una pantalla en blanco molesta.

---

## 📁 Archivo para Trabajar

- **Archivo a editar:** [`src/topics/03-component-composition/07-performance-composition-hub/Problem.tsx`](./Problem.tsx)
- Este archivo contiene los tipos TypeScript y los servicios mock listos, con las funciones y componentes en blanco listos para que implementes la solución completa.
