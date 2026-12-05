# 🎯 Metodología de Práctica: Lienzo en Blanco (React Certification)

> **Instrucción rápida para iniciar cualquier nueva sesión con el asistente:**
> *"Lee `PRACTICE_WORKFLOW.md` y sigamos exactamente esa metodología para practicar [temas/hooks]. Muéstrame primero el plan."*

---

## 🧭 Reglas Fundamentales para el Asistente (AI)

El objetivo principal de este repositorio es que **el desarrollador escriba el 100% de los componentes y la lógica por sí mismo** para desarrollar memoria muscular real de cara a certificaciones y entrevistas Senior de React.

### 1. Primero el Plan, Luego el Código
- Antes de crear o modificar archivos, presenta un **plan claro y conciso** con:
  - Nombre y número del reto (siguiendo la numeración del capítulo correspondiente en `src/topics/`).
  - Escenario realista de nivel producción/enterprise.
  - Estructura JSX declarativa que deberá soportar el consumidor.
  - Desglose de APIs/hooks y *edge cases* específicos que se pondrán a prueba.
- **Espera confirmación explícita** del usuario (`"sí"`, `"procede"`, o ajustes) antes de generar los archivos.

### 2. Estructura de Archivos por Reto
Cada nuevo ejercicio debe crearse en su propia carpeta dentro de `src/topics/<capitulo>/<numero-nombre-reto>/` con esta separación estricta:

1. **`api.ts` (Tipos, Datos Masivos y Servicios Mock):**
   - Contiene las interfaces TypeScript exportadas, datasets grandes (ej. 2,000–3,000 registros para pruebas reales de `useDeferredValue` / `useMemo`), funciones asíncronas simuladas (`setTimeout` de 1s–1.5s) y promesas cacheadas en `Map` para `Suspense` + `use(promise)`.
   - Diseñar los datos iniciales pensando en los casos borde (ej. incluir ítems en estado `'FAILED'` para probar reintentos y *upsert*).

2. **`README.md` (Especificación Completa):**
   - Explicación del escenario y snippet del JSX declarativo esperado.
   - Requerimientos divididos por secciones con listas de verificación (`- [ ]`).
   - Criterios de éxito medibles en pantalla (ej. contadores visuales `Renders: N` con `useRef`, cero warnings de `same key` en consola, atributos ARIA `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`).
   - Referencia rápida de los exports disponibles en `./api.ts`.

3. **`Problem.tsx` (Lienzo en Blanco REAL):**
   - **PROHIBIDO** escribir la implementación, esqueletos de componentes hijos, interfaces de props de los componentes o JSX adelantado.
   - **PROHIBIDO** crear un archivo `Solution.tsx` (a menos que el usuario lo pida explícitamente después de terminar).
   - Solo debe incluir los imports de `./api` comentados (para no romper `"noUnusedLocals": true` en `tsconfig.app.json`) y un componente raíz mínimo:
     ```tsx
     export function Problem() {
       return (
         <div style={{ padding: '1.5rem', color: '#64748b' }}>
           Lienzo en blanco listo. Consulta <code>README.md</code> y construye tus componentes desde cero aquí.
         </div>
       );
     }
     ```

4. **Integración en `src/App.tsx`:**
   - Importar el nuevo `Problem`, agregar el botón de navegación en la barra del capítulo correspondiente, añadir la tarjeta resumen en el `<aside>` lateral indicando la ruta de `Problem.tsx`, y dejarlo seleccionado como reto activo por defecto para visualizar cambios en vivo con HMR.
   - Verificar que `npx tsc --noEmit` no arroje errores en los archivos creados ni en `src/App.tsx`.

### 3. Dinámica de Revisión y Mentoría (Durante y al Finalizar)
- **No editar `Problem.tsx` por el usuario** cuando pregunte por un bug o comportamiento extraño. En su lugar:
  1. Leer su implementación actual en `Problem.tsx`.
  2. Explicar con precisión técnica el **porqué** ocurre el comportamiento (ej. referencias de memoria en `React.memo`, ciclo de vida de carriles en React 19, efecto $\times 2$ de `<StrictMode>`, o reglas de React Compiler).
  3. Mostrar el patrón o snippet puntual en la respuesta para que **el usuario mismo lo escriba y compruebe**.
- Cuando el usuario pida retroalimentación final del reto, entregar una evaluación honesta dividida en:
  - ✅ **Lo dominado a la primera.**
  - 🧠 **Tropiezos resueltos durante el ejercicio.**
  - 🔍 **Detalles o *edge cases* que hayan quedado pendientes** (accesibilidad ARIA, validaciones defensivas, tipado estricto, etc.).

---

## 🧠 Bitácora de Patrones y Trampas Ya Practicados (Referencia)

Resumen de lecciones clave consolidadas en los retos **3.4 – 3.10**:

1. **`React.Children` + Condicionales + Fallback Derivado:**
   - Limpiar hijos falsy (`false`, `null`, `undefined`) con `React.Children.toArray(children).filter(React.isValidElement)`.
   - Si una pestaña/vista condicional activa desaparece, **no usar `useEffect`** para resetear el estado (causa doble render y frame vacío); derivar el ID activo directamente durante el render:
     `const activeId = validChildren.some(c => c.props.id === currentId) ? currentId : validChildren[0]?.props.id;`

2. **`useTransition` + `<Suspense>` + Indicador de Carga Puro:**
   - Ubicar `<Suspense>` envolviendo el viewport compartido (fuera de cada panel individual) para que `startTransition` retenga visible la vista anterior atenuada mientras resuelve `use(promise)`.
   - **Nunca leer `ref.current` durante el render** para saber qué tab se clickeó; usar `useOptimistic` o un `useState` urgente fuera de `startTransition`.

3. **`useOptimistic` + `startTransition(async)` + Referencias Estables:**
   - Hacer el reductor de `useOptimistic` idempotente (*upsert* validando `current.some(item => item.id === incoming.id)`).
   - **No crear objetos literales nuevos (`{ ...item }`) adentro del reductor** si el ítem ya fue preparado en el handler; devolver la misma referencia `incoming` evita re-renders extra en hijos con `React.memo` cuando el reductor vuelve a ejecutarse.
   - Después de un `await`, envolver el `setState` real en `React.startTransition(() => setState(...))` (en lugar de volver a llamar al `startTransition` del hook `useTransition`, el cual dispara un render síncrono extra de `isPending = true`).

4. **`useCallback` + `React.memo` + `<StrictMode>`:**
   - Evitar dependencias reactivas cambiantes como `[items.length]` en `useCallback`; para contadores de IDs secuenciales en *event handlers*, usar `useRef`.
   - Recordar que `<StrictMode>` en desarrollo ejecuta cada render $\times 2$ (`2` en montaje, `+2` por cada actualización real).

5. **`useDeferredValue` + `useMemo`:**
   - Normalizar el término diferido (`deferredQuery.trim().toLowerCase()`) y ambos lados de la comparación para búsquedas *case-insensitive* reales.
   - Proteger cálculos de promedios con `.reduce(...)` contra arreglos vacíos (`records.length > 0 ? total / records.length : 0`) para evitar `NaN`.
