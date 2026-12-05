// ============================================================================
// 🛠️ TIPOS, DATOS MASIVOS Y SERVICIOS ASÍNCRONOS (Pre-construidos para el Reto 3.10)
// ============================================================================

export type IncidentStatus = 'RESOLVED' | 'MITIGATING' | 'FAILED';

export interface IncidentItem {
  id: string;
  title: string;
  severity: 'SEV-1' | 'SEV-2' | 'SEV-3';
  status: IncidentStatus;
  updatedAt: string;
}

/**
 * Lista inicial de incidentes.
 * Nota: 'inc-2' inicia en estado 'FAILED' intencionalmente para que pruebes
 * el flujo de "Reintentar" y verifiques la deduplicación/upsert en useOptimistic.
 */
export const initialIncidents: IncidentItem[] = [
  {
    id: 'inc-1',
    title: 'Latencia elevada en API Gateway US-East',
    severity: 'SEV-2',
    status: 'RESOLVED',
    updatedAt: '09:14 AM',
  },
  {
    id: 'inc-2',
    title: 'Timeout al reiniciar nodo primario de Redis',
    severity: 'SEV-1',
    status: 'FAILED',
    updatedAt: '09:42 AM',
  },
  {
    id: 'inc-3',
    title: 'Certificado TLS renovado en Edge Proxy',
    severity: 'SEV-3',
    status: 'RESOLVED',
    updatedAt: '10:05 AM',
  },
];

/**
 * Simula una mutación asíncrona en el servidor (~1200ms) para mitigar/resolver un incidente.
 * Devuelve el incidente actualizado con status 'RESOLVED' y la hora actual.
 */
export async function mockMitigateIncident(incident: IncidentItem): Promise<IncidentItem> {
  await new Promise((resolve) => setTimeout(resolve, 1200));
  return {
    ...incident,
    status: 'RESOLVED',
    updatedAt: new Date().toLocaleTimeString(),
  };
}

// ============================================================================
// 📊 DATOS MASIVOS PARA BÚSQUEDA DIFERIDA (2,500 REGISTROS FINOPS)
// ============================================================================

export interface CloudCostRecord {
  id: number;
  provider: 'AWS' | 'GCP' | 'Azure';
  environment: 'PROD' | 'STAGING' | 'DEV';
  resourceName: string;
  category: 'Compute' | 'Database' | 'Storage' | 'Networking';
  costUsd: number;
  isAnomaly: boolean;
}

export const mockCloudCosts: CloudCostRecord[] = Array.from({ length: 2500 }, (_, i) => {
  const providers: CloudCostRecord['provider'][] = ['AWS', 'GCP', 'Azure'];
  const environments: CloudCostRecord['environment'][] = ['PROD', 'STAGING', 'DEV'];
  const categories: CloudCostRecord['category'][] = ['Compute', 'Database', 'Storage', 'Networking'];

  const provider = providers[i % providers.length];
  const environment = environments[i % environments.length];
  const category = categories[i % categories.length];
  const isAnomaly = i % 7 === 0;
  const baseCost = isAnomaly ? 420 + (i % 350) : 25 + (i % 140);

  return {
    id: i + 1,
    provider,
    environment,
    category,
    resourceName: `${provider.toLowerCase()}-${environment.toLowerCase()}-${category.toLowerCase()}-cluster-${100 + i}`,
    costUsd: Number((baseCost + (i % 10) * 0.75).toFixed(2)),
    isAnomaly,
  };
});

// ============================================================================
// 🛰️ PROMESA CACHEADA PARA SUSPENSE + REACT 19 use()
// ============================================================================

export interface ClusterHealthReport {
  region: string;
  healthyPods: string;
  p99Latency: string;
  activeAlerts: number;
  monthlyBurnRate: string;
}

const clusterHealthCache = new Map<string, Promise<ClusterHealthReport>>();

/**
 * Devuelve una promesa cacheada (~1500ms) ideal para consumir con React 19 `use(promise)`.
 */
export function getClusterHealthPromise(cacheKey = 'global-health-v1'): Promise<ClusterHealthReport> {
  if (!clusterHealthCache.has(cacheKey)) {
    const promise = new Promise<ClusterHealthReport>((resolve) => {
      setTimeout(() => {
        resolve({
          region: 'Multi-Region (us-east-1 / eu-central-1)',
          healthyPods: '412 / 414 Ready',
          p99Latency: '38.4 ms',
          activeAlerts: 1,
          monthlyBurnRate: '$42,890 USD / mes',
        });
      }, 1500);
    });
    clusterHealthCache.set(cacheKey, promise);
  }
  return clusterHealthCache.get(cacheKey)!;
}
