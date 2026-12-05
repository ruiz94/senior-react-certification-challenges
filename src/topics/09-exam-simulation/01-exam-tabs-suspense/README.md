# Simulacro de Examen 9.1: `<Tabs>` & `<Tab>` con `<Suspense>` Externo

> **Objetivo:** Resolver de principio a fin y sin ayuda previa el ejercicio real del examen de certificación (`exam.md`), uniendo **`createContext`**, **`React.Children`**, **`React.cloneElement`** y **`useTransition`** frente a un límite `<Suspense>` colocado **por afuera** de `<Tabs>`.

---

## 🎯 El Enunciado del Examen

Debes implementar los componentes `<Tabs>` y `<Tab>` para que funcionen exactamente con esta estructura declarativa provista por el evaluador:

```tsx
<Suspense fallback={<div>Loading...</div>}>
  <Tabs defaultTab={0}>
    <Tab name="tab1">Tab 1</Tab>
    <Tab name="tab2">{0}</Tab>
    <Tab name="tab3">
      <InteractiveCounter />
    </Tab>
    <Tab name="Async Report">
      <AsyncExamReport />
    </Tab>
    {showExtraTab && (
      <Tab name="Bonus">Contenido condicional</Tab>
    )}
  </Tabs>
</Suspense>
```

### Reglas del enunciado original:
1. Cada `<Tab>` puede recibir **cualquier tipo de `children`**: strings, números (incluyendo `0` o decimales), etiquetas HTML, componentes con estado o componentes asíncronos que suspenden.
2. El examen recomienda combinar **`Context`**, **`React.Children.map`** (o `toArray`) y **`React.cloneElement`**.
3. Al hacer clic en un tab, debe marcarse visual y semánticamente como activo y mostrar únicamente el contenido correspondiente.
4. **`<Suspense>` envuelve a `<Tabs>` desde afuera:** cambiar hacia un `<Tab>` asíncrono **NO debe desmontar toda la barra de `<Tabs>`** ni reemplazar la interfaz por `<div>Loading...</div>`.

---

## 📋 Criterios de Aceptación y Casos Borde

### 1. Manipulación Segura de `children` (`React.Children` + `isValidElement`)
- [ ] Soportar 1 solo `<Tab>`, múltiples `<Tab>`, y `<Tab>` condicionales (`{showExtraTab && <Tab ... />}`) filtrando nodos no válidos (`false`, `null`, `undefined`) con `React.isValidElement`.
- [ ] **Primera pasada (`role="tablist"`):** Extraer `child.props.name` de cada `<Tab>` válido para generar dinámicamente los botones de navegación con índices consecutivos limpios (`0, 1, 2...`).
- [ ] **Accesibilidad ARIA completa:**
  - Contenedor de botones con `role="tablist"`.
  - Cada botón con `role="tab"`, `id={`tab-${index}`}`, `aria-selected={isActive}` y `aria-controls={`tabpanel-${index}`}`.
  - Panel activo con `role="tabpanel"`, `id={`tabpanel-${index}`}` y `aria-labelledby={`tab-${index}`}`.

### 2. Comunicación Híbrida (`React.cloneElement` + `Context`)
- [ ] Crear un `TabsContext` (con su custom hook `useTabsContext` que lance un error descriptivo si se usa fuera de `<Tabs>`) exponiendo al menos `{ activeTab, selectTab, isPending }`.
- [ ] En la **segunda pasada**, usar `React.cloneElement` para inyectar a cada `<Tab>` válido su índice calculado (`{ index }`).
- [ ] `<Tab>` debe leer `activeTab` desde `useTabsContext()`, comparar contra su `index` inyectado, y retornar `null` cuando no esté activo.
- [ ] **Children heterogéneos:** Asegurarte de que `<Tab name="Score">{0}</Tab>` renderice el número `0` correctamente (cuidado con hacer `if (!children) return null`).
- [ ] **Prueba del Contexto:** Dentro del tab interactivo (`<InteractiveCounter />`), incluye un botón *"Ir a Async Report"* que invoque `selectTab(...)` desde `useTabsContext()` para demostrar que cualquier descendiente profundo puede controlar las pestañas.

### 3. Protección contra el `<Suspense>` Externo (`useTransition`)
- [ ] Como `<Suspense fallback={<div>Loading...</div>}>` envuelve a `<Tabs>` por afuera, el cambio de pestaña en `selectTab` **debe ejecutarse dentro de `startTransition`**.
- [ ] **Criterio crítico:** Al hacer clic en `"Async Report"` (que tarda ~1.5s usando `use(getExamReportPromise())`), la barra de botones `<Tabs>` y el panel anterior **permanecen en pantalla** (puedes atenuar el panel con `opacity: isPending ? 0.6 : 1`), jamás aparece el `<div>Loading...</div>` global.
- [ ] Mostrar un indicador visual (ej. `⏳`) **en el botón de la pestaña recién clickeada** mientras `isPending` sea `true`, de forma 100% pura (`useOptimistic` o estado urgente, **sin leer `useRef` durante el render**).

### 4. Índice Seguro Derivado (Sin `useEffect`)
- [ ] Si `defaultTab` recibe un índice fuera de rango (ej. `defaultTab={99}` o `-1`), o si el usuario está viendo el tab condicional `"Bonus"` y lo oculta con un botón toggle, la vista debe caer automáticamente al índice `0`.
- [ ] Calcular este `safeActiveTab` como **estado derivado durante el render** (prohibido usar `useEffect` que cause doble render).

---

## 🛠️ Referencia Rápida de `./api.ts`

```ts
import {
  getExamReportPromise,  // (reportKey?: string) => Promise<ExamReportData> (~1.5s)
  resetExamReportCache,  // () => void (limpia el caché para re-probar Suspense)
  type ExamReportData,   // { id, candidateLevel, passedChecks, averageRenderMs, generatedAt, highlights }
} from './api';
```

## 📁 Archivo para Trabajar
- Construye toda tu solución desde cero en: [`src/topics/09-exam-simulation/01-exam-tabs-suspense/Problem.tsx`](./Problem.tsx)
