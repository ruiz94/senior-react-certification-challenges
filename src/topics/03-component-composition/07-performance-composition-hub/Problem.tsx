import React, {
  // Descomenta los hooks conforme los vayas necesitando:
  use,
  useCallback,
  useDeferredValue,
  useMemo,
  useOptimistic,
  useTransition,
  Suspense,
  useRef,
  useState,
  type ReactNode,
  useEffect,
} from 'react';

// ============================================================================
// 🛠️ MOCK SERVICES & ASYNC DATA (Pre-built for your practice)
// ============================================================================

export interface ReleaseItem {
  id: string;
  name: string;
  version: string;
  status: 'DEPLOYED' | 'PENDING';
  deployedAt?: string;
}

export const initialReleases: ReleaseItem[] = [
  { id: 'rel-1', name: 'Auth Gateway v2', version: '2.4.0', status: 'DEPLOYED', deployedAt: '10:15 AM' },
  { id: 'rel-2', name: 'Billing Microservice', version: '1.9.3', status: 'DEPLOYED', deployedAt: '11:42 AM' },
  { id: 'rel-3', name: 'GraphQL Federation', version: '3.1.0', status: 'DEPLOYED', deployedAt: '01:20 PM' },
];

/** Simulates an asynchronous deployment mutation to cloud servers (~1200ms delay) */
export async function mockDeployRelease(newRelease: ReleaseItem): Promise<ReleaseItem> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return {
    ...newRelease,
    status: 'DEPLOYED',
    deployedAt: new Date().toLocaleTimeString(),
  };
}

export interface AuditLog {
  id: number;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'CRITICAL';
  service: string;
  message: string;
  latencyMs: number;
}

/** Generates 3,000 realistic audit log entries for deferred filtering and useMemo stress tests */
export const mockAuditLogs: AuditLog[] = Array.from({ length: 3000 }, (_, i) => {
  const levels: AuditLog['level'][] = ['INFO', 'WARN', 'CRITICAL'];
  const services = ['auth-service', 'payment-api', 'edge-worker', 'db-replica', 'cache-redis'];
  const level = levels[i % 3 === 0 ? 2 : i % 2 === 0 ? 1 : 0];
  return {
    id: i + 1,
    timestamp: new Date(Date.now() - i * 15000).toLocaleTimeString(),
    level,
    service: services[i % services.length],
    message:
      level === 'CRITICAL'
        ? `Connection timeout or deadlock detected in ${services[i % services.length]} transaction #${1000 + i}`
        : level === 'WARN'
          ? `High memory pressure or cache miss rate elevated on cluster node #${(i % 8) + 1}`
          : `Request processed successfully with HTTP 200 OK across edge proxy node #${(i % 12) + 1}`,
    latencyMs: Math.floor(Math.random() * 450) + 20,
  };
});

export interface MetricsData {
  cpuUsage: string;
  memoryUsage: string;
  activeNodes: number;
  requestsPerSec: number;
  errorRate: string;
}

const metricsPromiseCache = new Map<string, Promise<MetricsData>>();

/** Returns a cached promise for React 19 Suspense / use() (~1500ms delay) */
export function getLiveMetricsPromise(key = 'cluster-metrics-v1'): Promise<MetricsData> {
  if (!metricsPromiseCache.has(key)) {
    const promise = new Promise<MetricsData>((resolve) => {
      setTimeout(() => {
        resolve({
          cpuUsage: '64.2%',
          memoryUsage: '14.8 GB / 32 GB',
          activeNodes: 28,
          requestsPerSec: 14250,
          errorRate: '0.012%',
        });
      }, 1500);
    });
    metricsPromiseCache.set(key, promise);
  }
  return metricsPromiseCache.get(key)!;
}

// ============================================================================
// 🎯 RETO 1: <WorkspacePanel> & <WorkspaceManager>
// Manipulación de Children, React.isValidElement, React.cloneElement y useTransition
// ============================================================================

export interface WorkspacePanelProps {
  id: string;
  title: string;
  badge?: string;
  children: ReactNode;
  /** Injected dynamically by WorkspaceManager via React.cloneElement */
  isActive?: boolean;
  /** Injected dynamically by WorkspaceManager via React.cloneElement */
  totalPanels?: number;
}

export function WorkspacePanel({
  children: _children,
  isActive: _isActive,
}: WorkspacePanelProps) {
  // TODO 1: Implementar WorkspacePanel
  // - Si isActive no es true, retornar null.
  if (!_isActive) return null;
  // - Si isActive es true, renderizar el children envuelto en un contenedor con role="tabpanel".
  return <div role='tabpanel'>{_children}</div>;
}

export interface WorkspaceManagerProps {
  defaultPanel?: string;
  children: ReactNode;
}

export function WorkspaceManager({
  defaultPanel: _defaultPanel,
  children: _children,
}: WorkspaceManagerProps) {
  // TODO 2: Implementar WorkspaceManager
  // 1. Manejar el estado del panel activo (activePanel) inicializado en defaultPanel.
  const [currentTab, setCurrentTab] = useState(_defaultPanel);
  const [isPendnig, startTransition] = useTransition();

  // 3. Filtrar de forma segura los nodos hijos con React.isValidElement (tolerar null, undefined, booleans).
  const validChild = React.Children.toArray(_children).filter(React.isValidElement) as React.ReactElement<WorkspacePanelProps>[];
  // 4. Pass 1 (Navegación Dinámica):
  //    - Iterar los hijos con React.Children (toArray o map).
  //    - Extraer child.props.id, child.props.title, child.props.badge.
  //    - Renderizar los botones de navegación con atributos de accesibilidad (role="tab", aria-selected, etc.).
  //    - Mostrar indicador visual si isPending es true (ej. "⏳ Cambiando...").
  // 5. Pass 2 (Viewport del Panel):
  //    - Usar React.cloneElement para inyectar { isActive: child.props.id === activePanel, totalPanels } a cada panel.
  //    - Aplicar un estilo o feedback visual si la transición está pendiente.
  const activeTab = validChild.some(child => child.props.id === currentTab) ? currentTab : validChild[0]?.props.id
  const [optimisticTab, setOptimisticTab] = useOptimistic(currentTab);
  // 2. Usar useTransition: envolver el cambio de panel en startTransition(() => setActivePanel(id)).
  const handleChangeTab = (id: string) => {
    startTransition(() => {
      setOptimisticTab(id);
      setCurrentTab(id);
    })
  }

  return <div>
    {validChild.map((child, index) => {
      const { id, title, badge } = child.props;
      const isCurrent = activeTab === id;
      return <button
        key={`tab-${id}`}
        id={`tab-${id}`}
        role='tab'
        aria-selected={isCurrent}
        style={{
          margin: '5px 4px',
          backgroundColor: isCurrent ? 'purple' : 'white',
          padding: '5px 10px',
          color: isCurrent ? 'white' : 'black',
          border: '1px solid black',

        }}
        onClick={() => handleChangeTab(id)}
      >{title} {badge && `- ${badge}`} {optimisticTab === id && isPendnig && '⏳ Cargando...'}</button>
    })}
    <div style={{ opacity: isPendnig ? '.5' : 1 }}>
      {validChild.map((child, index) => {
        const { id, title, badge } = child.props;
        return React.cloneElement(child, { isActive: activeTab === id, totalPanels: validChild.length });
      })}
    </div>
  </div>;
}

// ============================================================================
// 🎯 RETO 2: Mutaciones Optimistas y Memoización
// useOptimistic, useCallback, React.memo y Render Counter
// ============================================================================

export interface ReleaseItemCardProps {
  release: ReleaseItem;
  onDeploy: (id: string) => void;
}

// TODO 3: Envolver ReleaseItemCard con React.memo para evitar re-renders cuando
// se modifiquen otros elementos de la lista.
export const ReleaseItemCard = React.memo(function ReleaseItemCard({ release, onDeploy }: ReleaseItemCardProps) {
  // Contador de renders con useRef para auditoría visual
  const renderCount = useRef(0);
  renderCount.current += 1;

  return (
    <div
      style={{
        padding: '0.75rem 1rem',
        borderRadius: 8,
        border: '1px solid #e2e8f0',
        marginBottom: '0.5rem',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#ffffff',
      }}
    >
      <div>
        <div style={{ fontWeight: 600, color: '#1e293b' }}>
          {release.name} <span style={{ fontSize: '0.85rem', color: '#64748b' }}>({release.version})</span>
        </div>
        <div style={{ fontSize: '0.8rem', color: release.status === 'DEPLOYED' ? '#16a34a' : '#f59e0b', marginTop: 4 }}>
          {release.status === 'DEPLOYED' ? `✅ Desplegado (${release.deployedAt})` : '⏳ Desplegando en la nube...'}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        {/* Badge contador de renders: comprueba que NO se re-renderice al interactuar con otras tarjetas */}
        <span style={{ fontSize: '0.7rem', background: '#f1f5f9', padding: '0.2rem 0.4rem', borderRadius: 4, color: '#64748b' }}>
          Renders: {renderCount.current}
        </span>
        {release.status === 'PENDING' && (
          <button
            onClick={() => onDeploy(release.id)}
            style={{
              padding: '0.3rem 0.6rem',
              fontSize: '0.8rem',
              background: '#0284c7',
              color: '#ffffff',
              border: 'none',
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            Reintentar
          </button>
        )}
      </div>
    </div>
  );
})

export function OptimisticReleaseFeed() {
  // TODO 4: Implementar OptimisticReleaseFeed
  // 1. Estado real para la lista de releases (useState con initialReleases).
  const [releases, setReleases] = useState(initialReleases);
  const [, startTransition] = useTransition();
  // 2. useOptimistic para la lista:
  //    const [optimisticReleases, setOptimisticReleases] = useOptimistic(releases, (current, newRelease) => ...)
  const [optimisticReleases, setOptimisticReleases] = useOptimistic<ReleaseItem[], ReleaseItem>(
    releases,
    ((current, newRelease) =>
      current.some((item) => item.id === newRelease.id)
        ? current
        : [...current, newRelease]
    )
  );
  // 3. useCallback para handleDeploy o handleAddRelease para mantener la estabilidad referencial de las funciones.
  // const totalReleases = releases.length + 1;
  const nextItemId = useRef(releases.length + 1);
  const handleDeploy = useCallback((id?: string) => {
    startTransition(async () => {
      const nextID = nextItemId.current++;
      const newRelease: ReleaseItem = {
        id: id ? id : 'rel-' + nextID,
        name: 'Release ' + nextID,
        version: '3.' + nextID,
        status: 'PENDING'
      }
      setOptimisticReleases(newRelease)
      const deployedRelease = await mockDeployRelease(newRelease);
      startTransition(() => {
        setReleases(prev => [...prev, deployedRelease]);
      })

    })

  }, [])
  // 4. Al añadir/desplegar, disparar la actualización optimista inmediatamente, luego llamar a mockDeployRelease.
  return (
    <div style={{ padding: '1rem' }}>
      <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
        Panel de Releases con <code>useOptimistic</code> y <code>React.memo</code>.
      </p>
      <button onClick={() => handleDeploy()}>Lanzar Nuevo Release</button>
      {optimisticReleases.map((release) => <ReleaseItemCard key={release.id} release={release} onDeploy={handleDeploy} />)}
    </div>
  );
}

// ============================================================================
// 🎯 RETO 3: Filtrado Pesado y Valores Diferidos
// useDeferredValue, useMemo, React.memo
// ============================================================================

export interface AuditLogRowProps {
  log: AuditLog;
}

// TODO 5: Envolver AuditLogRow con React.memo
export const AuditLogRow = React.memo(function AuditLogRow({ log }: AuditLogRowProps) {
  const levelColors: Record<AuditLog['level'], { bg: string; text: string }> = {
    INFO: { bg: '#e0f2fe', text: '#0369a1' },
    WARN: { bg: '#fef3c7', text: '#b45309' },
    CRITICAL: { bg: '#fee2e2', text: '#b91c1c' },
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '80px 90px 140px 1fr 80px',
        gap: '0.5rem',
        padding: '0.5rem 0.75rem',
        borderBottom: '1px solid #f1f5f9',
        fontSize: '0.82rem',
        alignItems: 'center',
      }}
    >
      <span style={{ color: '#64748b' }}>{log.timestamp}</span>
      <span
        style={{
          background: levelColors[log.level].bg,
          color: levelColors[log.level].text,
          padding: '0.15rem 0.4rem',
          borderRadius: 4,
          fontWeight: 600,
          textAlign: 'center',
          fontSize: '0.75rem',
        }}
      >
        {log.level}
      </span>
      <span style={{ fontWeight: 500, color: '#334155' }}>{log.service}</span>
      <span style={{ color: '#475569', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {log.message}
      </span>
      <span style={{ textAlign: 'right', color: '#94a3b8' }}>{log.latencyMs}ms</span>
    </div>
  );
})

export function AuditLogExplorer() {
  // TODO 6: Implementar AuditLogExplorer con useDeferredValue y useMemo
  // 1. Estado local de búsqueda urgente (searchQuery) sincronizado con el <input>.
  const [searchQuery, setSearchQuery] = useState('');
  // 2. const deferredQuery = useDeferredValue(searchQuery);
  const deferredQuery = useDeferredValue(searchQuery);
  // 3. const isStale = deferredQuery !== searchQuery;
  const isStale = searchQuery !== deferredQuery;
  // 4. useMemo para filtrar los 3,000 mockAuditLogs según deferredQuery y calcular métricas agregadas:
  //    - Total encontrados, conteo de CRITICAL, tiempo promedio de latencia.
  const auditLogs = useMemo(() => {
    const logs = mockAuditLogs.filter(log => log.level.toLocaleLowerCase().startsWith(deferredQuery) || log.service.includes(deferredQuery) || log.message.toLocaleLowerCase().includes(deferredQuery));
    const totalCritical = logs.filter(log => log.level === 'CRITICAL').length;
    const totalWarning = logs.filter(log => log.level === 'WARN').length;
    return {
      logs,
      totalCritical,
      totalWarning
    }
  }, [deferredQuery])
  // 5. Renderizar barra de búsqueda, indicadores de estadísticas, aviso isStale y la lista de registros.
  return (
    <div style={{ padding: '1rem', opacity: isStale ? '0.6' : '1' }}>
      <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
        Explorador de auditoría con 3,000 registros, <code>useDeferredValue</code> y <code>useMemo</code>.
      </p>
      <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
      <div>
        <span>Critical: {auditLogs.totalCritical}</span>
        <span>Warnings: {auditLogs.totalWarning}</span>
      </div>
      {auditLogs.logs.map((log) => <AuditLogRow key={log.id} log={log} />)}
    </div>
  );
}

// ============================================================================
// 🎯 RETO 4: Carga Asíncrona Suspendida
// Suspense + React 19 use(promise)
// ============================================================================

export function MetricsSkeleton() {
  return (
    <div style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ height: 24, width: '40%', background: '#e2e8f0', borderRadius: 4 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} style={{ height: 90, background: '#f1f5f9', borderRadius: 8, border: '1px solid #e2e8f0' }} />
        ))}
      </div>
      <p style={{ color: '#94a3b8', fontSize: '0.85rem' }}>⏳ Conectando con los nodos del cluster en tiempo real...</p>
    </div>
  );
}

// TODO 7: Implementar LiveMetricsContent consumiendo getLiveMetricsPromise() con la función use()
export function LiveMetricsContent() {
  const data = use(getLiveMetricsPromise());
  console.log(data)
  return <div>
    <p>Active Nodes: {data.activeNodes}</p>
    <p>CPU Usage: {data.cpuUsage}</p>
    <p>Error Rate: {data.errorRate}</p>
    <p>Request Per Second: {data.requestsPerSec}</p>
  </div>;
}

// ============================================================================
// 🚀 VISTA PRINCIPAL (DEMO HARNESS)
// ============================================================================

export function Problem() {
  const [showDebugPanel, setShowDebugPanel] = useState(false);

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 0.25rem 0', color: '#0f172a' }}>
            🛰️ Enterprise Operations & Performance Workspace
          </h2>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#64748b' }}>
            Reto 3.9: <code>React.Children</code> + <code>cloneElement</code> + <code>useMemo</code> + <code>useCallback</code> + <code>useOptimistic</code> + <code>useDeferredValue</code> + <code>Suspense</code>
          </p>
        </div>

        <button
          onClick={() => setShowDebugPanel((prev) => !prev)}
          style={{
            padding: '0.45rem 0.85rem',
            background: showDebugPanel ? '#ef4444' : '#64748b',
            color: '#ffffff',
            border: 'none',
            borderRadius: 6,
            fontSize: '0.82rem',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          {showDebugPanel ? '✕ Ocultar Panel Debug' : '+ Probar Panel Condicional'}
        </button>
      </div>

      {/* COMPONENTE PRINCIPAL DECLARATIVO */}
      <WorkspaceManager defaultPanel="releases">
        <WorkspacePanel id="releases" title="Release Pipeline" badge="Optimistic">
          <OptimisticReleaseFeed />
        </WorkspacePanel>

        <WorkspacePanel id="audit" title="Audit Telemetry" badge="3,000 logs">
          <AuditLogExplorer />
        </WorkspacePanel>

        <WorkspacePanel id="metrics" title="Live Metrics" badge="Suspense Async">
          <Suspense fallback={<MetricsSkeleton />}>
            <LiveMetricsContent />
          </Suspense>
        </WorkspacePanel>

        {/* Panel condicional para comprobar validación segura con React.isValidElement */}
        {showDebugPanel && (
          <WorkspacePanel id="debug" title="Debug Engine" badge="Experimental">
            <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: 8, border: '1px dashed #cbd5e1' }}>
              <h4 style={{ margin: '0 0 0.5rem 0', color: '#334155' }}>🛠️ Panel de Diagnóstico Interno</h4>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>
                Este panel solo se monta condicionalmente. Si tu <code>WorkspaceManager</code> filtra correctamente los
                hijos con <code>React.isValidElement</code>, aparecerá y desaparecerá limpiamente sin desincronizar los índices.
              </p>
            </div>
          </WorkspacePanel>
        )}
      </WorkspaceManager>
    </div>
  );
}
