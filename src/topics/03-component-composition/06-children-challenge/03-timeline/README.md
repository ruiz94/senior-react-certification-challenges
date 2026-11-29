# Reto 3: `<Timeline>` & `<TimelineStep>` (Pipeline de Seguimiento Vertical)

> **Objetivo:** Construir un componente vertical de línea de tiempo (`<Timeline>`) y pasos (`<TimelineStep>`) desde cero utilizando **`React.Children`** para inyectar información posicional y de estado relativo (`isFirst`, `isLast`, `stepNumber`, `status`).

---

## 🎯 El Escenario

Te han solicitado construir el sistema de seguimiento de estados para el pipeline de **Despliegue y Logística de Envíos** en una aplicación enterprise.

El consumidor debe poder declarar el timeline de forma totalmente declarativa:

```tsx
<Timeline activeStep={activeStep} orientation="vertical">
  <TimelineStep title="Orden Confirmada" timestamp="24 Nov, 10:30 AM">
    <p>El pago fue procesado con éxito y la orden ingresó a bodega.</p>
  </TimelineStep>

  {/* Paso condicional: Debe integrarse en el conteo e índices sin desfasar líneas */}
  {isExpressDelivery && (
    <TimelineStep title="Inspección Prioritaria Express" timestamp="24 Nov, 11:15 AM" badge="Express">
      <p>Verificación de empaque acelerado para cliente VIP.</p>
    </TimelineStep>
  )}

  <TimelineStep title="En Tránsito" timestamp="25 Nov, 08:00 AM">
    <p>Paquete en ruta con transportadora DHL (Guía #94012).</p>
  </TimelineStep>

  <TimelineStep title="En Reparto Local" timestamp="26 Nov, 09:30 AM">
    <p>El mensajero asignado tiene el paquete en ruta de entrega.</p>
  </TimelineStep>

  <TimelineStep title="Entregado">
    <p>Pendiente de firma del destinatario.</p>
  </TimelineStep>
</Timeline>
```

---

## 📋 Requerimientos y Criterios de Aceptación

### 1. Manipulación de `children` y Cálculo Posicional
- [ ] **Filtrado seguro:** Validar los hijos con `React.isValidElement(child)` y limpiar valores falsy con `React.Children.toArray(children)`.
- [ ] **Detección de límites (`isFirst` / `isLast`):**
  - `<Timeline>` debe calcular el total de pasos válidos (`totalSteps`).
  - Cada `<TimelineStep>` debe recibir `isFirst = index === 0` e `isLast = index === totalSteps - 1`.
  - **CRUCIAL:** ¡El último paso (`isLast === true`) **NUNCA debe pintar la línea vertical conectora hacia abajo**!
  - Si un paso condicional desaparece (`isExpressDelivery = false`), el cálculo de `isLast` debe ajustarse dinámicamente sin dejar líneas huérfanas.

### 2. Inyección de Estado y Numeración
- [ ] Inyectar el número de paso: `stepNumber = index + 1`.
- [ ] Calcular automáticamente el estado (`status`) de cada paso con base en `activeStep`:
  - **`'completed'`**: si `index < activeStep` (ej. ícono de check verde `✓`).
  - **`'current'`**: si `index === activeStep` (ej. círculo destacado azul con el número o indicador activo).
  - **`'upcoming'`**: si `index > activeStep` (ej. círculo gris deshabilitado/pendiente).
- [ ] Si el consumidor pasa una prop explícita `status="error"` en un `<TimelineStep>`, esa prop manual debe tener prioridad sobre el cálculo automático.

### 3. Anatomía Visual del `<TimelineStep>`
Cada ítem debe componer:
1. **Columna Izquierda (Eje de la Línea de Tiempo):**
   - **Nodo / Círculo:** Muestra el ícono o número de paso según su estado (`completed`, `current`, `upcoming`).
   - **Línea Conectora:** Línea vertical que une este nodo con el siguiente. Recuerda: solo se renderiza si `!isLast`. Si el paso ya está completado (`index < activeStep`), la línea conectora debe pintarse del color de completado (ej. verde o azul activo).
2. **Columna Derecha (Contenido del Paso):**
   - Cabecera con `title`, `timestamp` (si existe) y `badge` opcional.
   - Cuerpo que renderiza `children` (descripción, botones, etc.).

### 4. Accesibilidad y Semántica
- [ ] Usar etiquetas semánticas: `<ol>` para la lista de pasos o `<div role="list">`, y `<li>` o `<div role="listitem">` para cada paso.
- [ ] Atributo `aria-current="step"` únicamente en el paso que tenga `status === 'current'`.

### 5. Controles Interactivos en la Demo
- [ ] En `Problem.tsx`, agrega controles para probar:
  - Botón **"Avanzar Paso"** (`activeStep + 1`).
  - Botón **"Retroceder Paso"** (`activeStep - 1`).
  - Checkbox o toggle para **"Entrega Express (Paso Condicional)"**, verificando que al activarlo o desactivarlo las líneas y numeraciones sigan perfectas.

---

## 📁 Archivo para Trabajar
- Edita el archivo: [`src/topics/03-component-composition/06-children-challenge/03-timeline/Problem.tsx`](./Problem.tsx)

> **Nota:** El archivo está en blanco para que implementes `<Timeline>`, `<TimelineStep>`, sus tipos TypeScript y la demo interactiva desde cero.
