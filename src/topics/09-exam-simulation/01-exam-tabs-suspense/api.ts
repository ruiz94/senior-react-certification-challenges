// ============================================================================
// 🛠️ SERVICIOS ASÍNCRONOS MOCK PARA EL SIMULACRO DE EXAMEN (9.1)
// ============================================================================

export interface ExamReportData {
  id: string;
  candidateLevel: string;
  passedChecks: string;
  averageRenderMs: number;
  generatedAt: string;
  highlights: string[];
}

const reportPromiseCache = new Map<string, Promise<ExamReportData>>();

/**
 * Devuelve una promesa cacheada (~1500ms) para consumir con React 19 `use(promise)`
 * dentro de uno de los `<Tab>` y comprobar que el `<Suspense>` externo NO desmonte
 * toda la barra de `<Tabs>`.
 */
export function getExamReportPromise(reportKey = 'cert-report-2026'): Promise<ExamReportData> {
  if (!reportPromiseCache.has(reportKey)) {
    const promise = new Promise<ExamReportData>((resolve) => {
      setTimeout(() => {
        resolve({
          id: reportKey,
          candidateLevel: 'Senior React Architect',
          passedChecks: '24 / 24 Core & Concurrent Checks',
          averageRenderMs: 2.4,
          generatedAt: new Date().toLocaleTimeString(),
          highlights: [
            'Suspense externo protegido con Concurrent Transitions',
            'Árbol opaco de props.children validado con isValidElement',
            'Comunicación híbrida Context + cloneElement',
          ],
        });
      }, 1500);
    });
    reportPromiseCache.set(reportKey, promise);
  }
  return reportPromiseCache.get(reportKey)!;
}

/**
 * Limpia el caché de promesas por si quieres volver a disparar el estado de carga
 * de Suspense desde un botón de prueba sin recargar toda la página.
 */
export function resetExamReportCache(): void {
  reportPromiseCache.clear();
}
