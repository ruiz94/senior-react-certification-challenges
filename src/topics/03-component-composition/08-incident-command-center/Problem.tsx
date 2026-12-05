// ============================================================================
// 🚨 RETO 3.10: INCIDENT COMMAND & FINOPS CENTER (LIENZO EN BLANCO)
// Lee todas las instrucciones y criterios de aceptación en ./README.md
// ============================================================================
import React, { Suspense, useCallback, useDeferredValue, useMemo, useOptimistic, useRef, useState, useTransition, use } from 'react';
// Descomenta conforme vayas construyendo tus componentes desde cero:
import {
  initialIncidents,
  mockMitigateIncident,
  mockCloudCosts,
  getClusterHealthPromise,
  type IncidentItem,
  type IncidentStatus,
  type CloudCostRecord,
  type ClusterHealthReport,
} from './api';

type DeckView = {
  children: React.ReactNode,
  id: string,
  label: string,
  badge: string,
  isActive?: boolean,
  positionLabel?: string
}

const DeckView = ({ id, children, isActive, positionLabel }: DeckView) => {
  if (!isActive) return null;

  return <div role='tabpanel' id={`panel-${id}`}>
    <strong>{positionLabel}</strong>
    <div style={{ border: '1px solid black', padding: '5px', boxSizing: 'border-box' }}>{children}</div>
  </div>;
}

type CommandDeck = {
  children: React.ReactNode,
  defaultView: string
}

const CommandDeck = ({ children, defaultView }: CommandDeck) => {

  const validChildren = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<DeckView>[];
  const [currentTab, setCurrentTab] = useState(defaultView);
  const [isPending, startTransition] = useTransition();
  const [optimisticNextTab, setOptimisticNextTab] = useOptimistic<string | null>(null);

  const activeTab = validChildren.some(child => child.props.id === currentTab) ? currentTab : validChildren[0].props.id;

  const handleChangeTab = (id: string) => {
    startTransition(() => {
      setOptimisticNextTab(id)
      setCurrentTab(id);
    })
  }

  return <div>
    <div role='tablist'>
      {validChildren.map((child) => {
        const { id, label, badge } = child.props;
        return <button
          key={id}
          id={`tab-${id}`}
          role='tab'
          aria-selected={activeTab === id}
          aria-controls={`panel-${id}`}
          style={{
            backgroundColor: activeTab === id ? 'gray' : 'white',
            color: activeTab === id ? 'white' : 'black',
            padding: '5px 10px'
          }}
          onClick={() => handleChangeTab(id)}
        >
          {label} - {badge}
          {optimisticNextTab === id && '⏳ Cargando...'}
        </button>
      })}
    </div>
    <Suspense fallback={<DeckSkeleton />}>
      <div
        style={{
          opacity: isPending ? '.6' : '1'
        }}
      >
        {validChildren.map((child, index) => {
          return React.cloneElement(child, { isActive: activeTab === child.props.id, positionLabel: `vista ${index + 1} de ${validChildren.length}` });
        })}
      </div>
    </Suspense>
  </div>
}

const DeckSkeleton = () => {
  return <div>
    <h2>Loading...</h2>
  </div>
}

const IncidentQueueView = () => {
  const [incidents, setIncidents] = useState(initialIncidents)
  const [optimistiIncidents, setOptimisticIncidents] = useOptimistic<IncidentItem[], IncidentItem>(incidents, (incidents, newIncident) => {
    return incidents.some(inc =>
      inc.id === newIncident.id)
      ? incidents.map(inc => inc.id === newIncident.id && inc.status !== "RESOLVED" ? newIncident : inc)
      : [...incidents, newIncident]
  });
  const [isPending, startTransaition] = useTransition();
  const nextIncidentId = useRef(incidents.length);
  const handleAddIncident = useCallback((inc?: IncidentItem) => {

    let newIncident: IncidentItem = inc;
    let nextID = nextIncidentId.current
    if (!inc) {
      nextIncidentId.current++;
      nextID = nextIncidentId.current;
    }
    newIncident = inc ? { ...inc, status: 'MITIGATING' } : {
      id: 'inc-' + nextID,
      title: 'Latencia elevada en API Gateway US-East',
      severity: 'SEV-2',
      status: 'MITIGATING',
      updatedAt: '09:14 AM',
    }
    startTransaition(async () => {


      setOptimisticIncidents(newIncident);
      const incidentAdded = await mockMitigateIncident(newIncident);
      startTransaition(() => {
        setIncidents(prev =>
          prev.some(inc =>
            inc.id === incidentAdded.id)
            ? prev.map(inc => inc.id === incidentAdded.id ? { ...inc, ...incidentAdded } : inc)
            : [...prev, incidentAdded]
        )
      })
    })
  }, [])

  const handleLimpiar = () => {
    setIncidents(prev => prev.filter(inc => inc.status !== 'RESOLVED'));
  }

  return <div>Inciden Queu View

    <div>
      <button disabled={isPending} onClick={() => handleAddIncident()}>🚨 {isPending ? 'Agregando' : 'Nuevo'} Incidente</button>
      <button onClick={handleLimpiar}>🗑️ Limpiiar Resueltos</button>
    </div>

    <div style={{ width: '100%' }}>
      {optimistiIncidents.map(inc => {
        return <IncidentCard key={inc.id} inc={inc} onRetry={handleAddIncident} />
      })}
    </div>
  </div>
}

const IncidentCard = React.memo(({ inc, onRetry }: { inc: IncidentItem, onRetry: (inc: IncidentItem) => void }) => {
  const renderRef = useRef(0);
  renderRef.current++;
  return <div style={{
    margin: '10px 5px',
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between'
  }}>
    <div>
      <p style={{
        fontSize: '22px',
        fontWeight: 'bold'
      }}
      >{inc.title}</p>
      {inc.severity} | {inc.status}
      {inc.status === 'FAILED' && (
        <button onClick={() => onRetry(inc)}>🔄 Reintentar</button>
      )}
    </div>
    <span style={{
      border: '1px solid green'
    }}
    >Renders: {renderRef.current}
    </span>
  </div>
})

const CloudCostExplorer = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const deferredQuery = useDeferredValue(searchQuery);

  const isStale = deferredQuery !== searchQuery;

  const data = useMemo(() => {
    const normalized = deferredQuery.trim().toLowerCase();
    const records = mockCloudCosts.filter(cost =>
      cost.provider.toLowerCase().includes(normalized)
      || cost.environment.toLowerCase().includes(normalized)
      || cost.category.toLowerCase().includes(normalized)
      || cost.resourceName.toLowerCase().includes(normalized)
    )
    const totalCost = records.reduce((acc, rec) => acc + rec.costUsd, 0);

    return {
      records,
      totalFound: records.length,
      anomaliesCount: records.filter(rec => rec.isAnomaly).length,
      averageCost: records.length > 0 ? Number((totalCost / records.length).toFixed(2)) : 0
    }
  }, [deferredQuery])

  return <div>
    <input type="text" name="" id="" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
    {isStale && <p>⏳ Recalculando</p>}
    <div style={{ opacity: isStale ? '.6' : 1 }}>
      <p>Total Found: {data.totalFound}</p>
      <p>Anomalies: {data.anomaliesCount}</p>
      <p>Average Cost: {data.averageCost}</p>
      {data.records.map(cost => <CostRecordRow key={cost.id} cost={cost} />)}
    </div>
  </div>
}

const CostRecordRow = React.memo(({ cost }: { cost: CloudCostRecord }) => {
  return <div role='row' style={{
    display: 'flex',
    "justifyContent": "space-between",
    margin: "5px 0px"
  }}>
    <span>{cost.provider}</span>
    <span>{cost.environment}</span>
    <span>{cost.category}</span>
    <span>{cost.resourceName}</span>
  </div>
})

const ClusterHealthView = () => {
  const report: ClusterHealthReport = use(getClusterHealthPromise());
  return <div>
    <p>Region: {report.region}</p>
    <p>Health Pods: {report.healthyPods}</p>
    <p>P99 Latency: {report.p99Latency}</p>
    <p>Active Alerts: {report.activeAlerts}</p>
    <p>Monthly Burn Rate: {report.monthlyBurnRate}</p>
  </div>
}

const WarRoomPanel = () => {
  return <div>War Room Panel</div>
}

export function Problem() {
  const [showWarRoom, setShowWarRoom] = useState(false);
  return (
    <div style={{ padding: '1.5rem', color: '#64748b' }}>
      <button onClick={() => setShowWarRoom(prev => !prev)}>{showWarRoom ? 'Hide' : 'Show'} Warm Room</button>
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
    </div>
  );
}
