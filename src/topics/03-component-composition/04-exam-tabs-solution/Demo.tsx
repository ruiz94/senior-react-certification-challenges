import { Suspense, use, useState } from 'react';
import { Tabs, Tab } from './Tabs';

// ============================================================================
// Simulación de un recurso asíncrono para probar Suspense
// ============================================================================
const promiseCache = new Map<string, Promise<{ title: string; body: string }>>();

function getAsyncData(key: string) {
  if (!promiseCache.has(key)) {
    const promise = new Promise<{ title: string; body: string }>((resolve) => {
      setTimeout(() => {
        resolve({
          title: 'Datos Cargados Vía Suspense',
          body: 'Este componente suspendió su renderizado por 1.2 segundos. Gracias a startTransition en <Tabs>, la barra de pestañas NUNCA desapareció y el tab anterior siguió visible.',
        });
      }, 1200);
    });
    promiseCache.set(key, promise);
  }
  return promiseCache.get(key)!;
}

function AsyncResourceComponent() {
  const data = use(getAsyncData('tab-async-resource'));

  return (
    <div style={{ background: '#f0fdf4', padding: '1rem', borderRadius: 8, border: '1px solid #bbf7d0' }}>
      <h4 style={{ color: '#166534', margin: '0 0 0.5rem 0' }}>✅ {data.title}</h4>
      <p style={{ color: '#15803d', margin: 0, fontSize: '0.9rem' }}>{data.body}</p>
    </div>
  );
}

function InteractiveCounter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <h4 style={{ margin: '0 0 0.5rem 0' }}>Contador Interactivo</h4>
      <p style={{ margin: '0 0 0.75rem 0', color: '#64748b', fontSize: '0.9rem' }}>
        El tab soporta componentes complejos con estado local propio.
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <button
          onClick={() => setCount((c) => c + 1)}
          style={{
            padding: '0.4rem 0.8rem',
            background: '#0284c7',
            color: '#fff',
            border: 'none',
            borderRadius: 6,
            cursor: 'pointer',
          }}
        >
          Incrementar: {count}
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// Demo Principal
// ============================================================================
export function ExamTabsDemo() {
  return (
    <div style={{ maxWidth: 680, margin: '2rem auto', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.5rem 0', color: '#1e293b' }}>
          📝 Ejercicio de Examen: Tabs con Children & Suspense
        </h2>
        <p style={{ margin: 0, color: '#64748b', fontSize: '0.95rem' }}>
          Estructura exacta solicitada en la certificación con soporte para cualquier tipo de children y Concurrent Suspense.
        </p>
      </div>

      {/* CASO 1: Estructura exacta solicitada en el examen */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1rem', color: '#334155', marginBottom: '0.75rem' }}>
          1. Estructura exacta del examen (Texto plano / HTML / Componentes)
        </h3>

        <Suspense fallback={<div style={{ padding: '1rem', background: '#fef3c7', borderRadius: 8 }}>⏳ Loading...</div>}>
          <Tabs defaultTab={0}>
            <Tab name="tab1">Tab 1: Contenido simple en texto</Tab>
            <Tab name="tab2">Tab 2: Texto secundario con número: {42}</Tab>
            <Tab name="tab3">Tab 3: Tercera pestaña activa</Tab>
          </Tabs>
        </Suspense>
      </div>

      {/* CASO 2: Prueba Senior Completa con Children diversos y Suspense asíncrono */}
      <div style={{ marginTop: '2rem' }}>
        <h3 style={{ fontSize: '1rem', color: '#334155', marginBottom: '0.75rem' }}>
          2. Prueba con Children avanzados (HTML, Estado, y Suspense real)
        </h3>

        <Suspense
          fallback={
            <div style={{ padding: '1.5rem', background: '#fee2e2', color: '#991b1b', borderRadius: 8, fontWeight: 600 }}>
              ⚠️ Si ves esto al cambiar de tab, el componente falló la prueba de Suspense.
            </div>
          }
        >
          <Tabs defaultTab={0}>
            <Tab name="HTML & Texto">
              <div>
                <h4 style={{ margin: '0 0 0.5rem 0' }}>Soporte de HTML y Nodos React</h4>
                <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem' }}>
                  Acepta strings, números ({100}), elementos nativos <code>&lt;strong&gt;</code>, listas y fragmentos.
                </p>
              </div>
            </Tab>

            <Tab name="Componente con Estado">
              <InteractiveCounter />
            </Tab>

            <Tab name="Recurso Asíncrono (Suspense)">
              <AsyncResourceComponent />
            </Tab>
          </Tabs>
        </Suspense>
      </div>
    </div>
  );
}
