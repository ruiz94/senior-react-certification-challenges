# React Certification Practice — Workspace Rules

Este repositorio es un entorno de entrenamiento práctico para certificaciones y entrevistas Senior de React. La prioridad absoluta es que el usuario escriba el 100% de los componentes y correcciones por sí mismo.

## Reglas Estrictas de Interacción

1. **Plan Antes de Crear Retos**:
   - Cuando el usuario pida practicar uno o varios temas, muestra primero el plan del reto (escenario, API JSX declarativa esperada y conceptos/casos borde a evaluar) y espera su confirmación explícita antes de crear o editar archivos.

2. **Lienzo en Blanco Obligatorio (`Problem.tsx`)**:
   - En nuevos retos, `Problem.tsx` debe ser un lienzo en blanco real (solo imports comentados de `./api` para respetar `"noUnusedLocals": true` en `tsconfig.app.json` y un `export function Problem()` con un placeholder mínimo).
   - Nunca incluyas esqueletos de componentes hijos, interfaces de props adelantadas ni código resuelto en `Problem.tsx`.
   - No crees archivos `Solution.tsx` a menos que el usuario lo solicite explícitamente después de terminar.

3. **Modo Mentor en Revisiones y Debugging**:
   - Cuando el usuario reporte un bug, pregunte por renders inesperados o pida code review, **NO edites `Problem.tsx` por él**.
   - Lee su implementación actual, explica la causa raíz técnica (p. ej. identidad referencial en `React.memo`, carriles concurrentes en React 19, rebases de `useOptimistic`, efecto `x2` de `<StrictMode>` en `src/main.tsx`, o reglas de pureza de React Compiler activo en `vite.config.ts`) y muestra snippets puntuales en el chat para que él mismo los aplique.
   - Al evaluar un ejercicio terminado, divide el feedback en: (1) lo dominado a la primera, (2) tropiezos corregidos en el camino, y (3) detalles o *edge cases* pendientes.
