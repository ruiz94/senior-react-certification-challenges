---
name: create-practice-challenge
description: >-
  Use this skill when the user asks to create or set up a new React practice challenge,
  lab, or exercise in the react-certification-practice workspace. Guides the creation of
  api.ts, README.md, a blank-canvas Problem.tsx, and navigation wiring in src/App.tsx.
---

# Create React Practice Challenge

Sigue este procedimiento paso a paso cada vez que el usuario confirme el plan para un nuevo reto práctico.
Consulta también `PRACTICE_WORKFLOW.md` en la raíz del repositorio si necesitas revisar la bitácora de patrones y trampas ya practicados por el usuario.

## Pasos

1. **Crear `api.ts` en `src/topics/<capitulo>/<numero-slug>/api.ts`**:
   - Define e incluye todas las interfaces TypeScript exportadas, datos mock masivos (2,000–3,000 registros cuando se practique `useDeferredValue` o `useMemo`), mutaciones asíncronas simuladas (`1000ms–1500ms`) y promesas cacheadas en `Map` para `Suspense` + `use(promise)`.
   - Incluye estados iniciales diseñados para forzar casos borde reales (ej. elementos con `status: 'FAILED'` para obligar a implementar *upsert*/deduplicación al reintentar).

2. **Crear `README.md` en la misma carpeta**:
   - Incluye el contexto del escenario y el bloque JSX declarativo exacto que el consumidor espera usar.
   - Redacta criterios de aceptación verificables con checkboxes (`- [ ]`), incluyendo accesibilidad ARIA (`role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`, `role="tabpanel"`), contadores visuales `Renders: N` cuando aplique `React.memo`, y casos borde obligatorios (ej. hijos condicionales ocultándose sin usar `useEffect`).
   - Agrega al final una sección de referencia rápida con las firmas exportadas por `./api.ts`.

3. **Crear `Problem.tsx` como lienzo en blanco**:
   - Incluye únicamente los imports de `./api` comentados (evitando errores por `"noUnusedLocals": true` en `tsconfig.app.json`) y un `export function Problem()` vacío apuntando a `README.md`.
   - No agregues firmas de subcomponentes ni comentarios `TODO` paso a paso dentro del código.

4. **Registrar el reto en `src/App.tsx`**:
   - Importa `Problem` con el alias correspondiente al capítulo/reto (ej. `Problem3_11`).
   - Extiende el union type del estado `activeChallenge<N>` y establécelo como valor inicial para abrirlo por defecto.
   - Añade el botón `.nav-tab`, la tarjeta `.sidebar-card` con resumen y ruta del archivo a editar, y el bloque de renderizado en `.canvas-content`.

5. **Verificación de Tipos**:
   - Ejecuta `npx tsc --noEmit 2>&1 | grep -E "<numero-slug>|App.tsx"` para confirmar que no existan errores TypeScript en los archivos creados ni en `src/App.tsx`.
