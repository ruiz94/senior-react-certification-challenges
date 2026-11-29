# Reto 2: `<Accordion>` con Modo Exclusivo y Múltiple

> **Objetivo:** Construir un componente `<Accordion>` y `<AccordionItem>` completamente accesible y flexible desde cero, utilizando **`React.Children`** (`Children.map` o `Children.toArray`) junto con **`React.cloneElement`** o **`Context`**.

---

## 🎯 El Escenario

Te han encargado diseñar un sistema de Acordeón para la sección de **Preguntas Frecuentes (FAQ) y Configuración del Workspace** en un panel empresarial.

El consumidor debe poder declarar el acordeón de forma totalmente declarativa:

```tsx
<Accordion allowMultiple={false} defaultExpanded={[0]}>
  <AccordionItem title="Autenticación y Seguridad 2FA" badge="Requerido">
    <p>Todos los miembros deben configurar una llave de seguridad FIDO2 o TOTP.</p>
  </AccordionItem>

  <AccordionItem title="Suscripción y Límites de Asientos" badge="Finanzas">
    <div className="billing-summary">
      <p>Plan actual: <strong>Enterprise Platinum</strong> (32/50 licencias en uso).</p>
    </div>
  </AccordionItem>

  {/* Item condicional: debe ignorarse limpiamente si es false/null */}
  {isEnterprise && (
    <AccordionItem title="Auditoría de Logs y Cumplimiento SOC2" badge="PRO">
      <p>Retención extendida de eventos por 365 días activada.</p>
    </AccordionItem>
  )}

  <AccordionItem title="Integraciones y Webhooks">
    <p>Configura endpoints HTTP para recibir eventos en tiempo real.</p>
  </AccordionItem>
</Accordion>
```

---

## 📋 Requerimientos y Criterios de Aceptación

### 1. Manipulación de `children` con `React.Children`
- [ ] **Filtrado seguro:** Validar cada nodo con `React.isValidElement(child)`. Si el consumidor incluye condicionales (`{isEnterprise && <AccordionItem ... />}`) que devuelvan `false`, `null` o `undefined`, no deben contarse ni romper el renderizado.
- [ ] **Inyección de Props o Context:**
  - `<Accordion>` debe comunicarle a cada `<AccordionItem>`:
    - `index`: su posición numérica dentro de la lista de ítems válidos.
    - `isOpen`: si el ítem actual está expandido o colapsado.
    - `onToggle`: la función para alternar su estado al hacer clic en su encabezado.
  - Puedes inyectar estas props mediante **`React.cloneElement`** o compartirlas mediante un **`AccordionContext`** (o ambos).

### 2. Comportamiento de Expansión (`allowMultiple`)
- [ ] **Modo Exclusivo (`allowMultiple={false}`):**
  - Solo un ítem puede estar abierto a la vez.
  - Al hacer clic en un ítem cerrado, se abre este y **se cierra automáticamente el que estaba abierto**.
  - Si se hace clic en el ítem que ya está abierto, se colapsa (quedando todos cerrados).
- [ ] **Modo Múltiple (`allowMultiple={true}`):**
  - Varios ítems pueden estar abiertos al mismo tiempo de forma independiente.
- [ ] **Soporte de `defaultExpanded`:**
  - Debe aceptar un array de índices iniciales (ej. `[0]` para abrir el primero por defecto, o `[0, 1]` en modo múltiple).

### 3. Anatomía del `<AccordionItem>`
- [ ] Cada ítem debe contener:
  1. **Cabecera clickeable (`<button>`):** Muestra el `title`, el `badge` (si existe), y un ícono/indicador visual (como `▼` o `▶`) que rote o cambie cuando esté abierto.
  2. **Panel de contenido (`<div>`):** Renderiza los `children` pasados al ítem. Si está colapsado, el contenido no debe mostrarse (o debe ocultarse con estilos/animación).

### 4. Estándares de Accesibilidad WAI-ARIA
- [ ] El botón de la cabecera debe tener:
  - `aria-expanded={isOpen}` (`true` o `false`).
  - `aria-controls={`accordion-panel-${index}`}`.
  - `id={`accordion-header-${index}`}`.
- [ ] El panel de contenido debe tener:
  - `role="region"`.
  - `id={`accordion-panel-${index}`}`.
  - `aria-labelledby={`accordion-header-${index}`}`.

### 5. Bonus Senior (Opcional)
- [ ] **Acciones globales:** Agregar botones superiores para *"Expandir Todos"* y *"Colapsar Todos"* cuando `allowMultiple={true}`.

---

## 📁 Archivo para Trabajar
- Edita el archivo: [`src/topics/03-component-composition/06-children-challenge/02-accordion/Problem.tsx`](./Problem.tsx)

> **Nota:** El archivo está completamente en blanco para que definas las interfaces TypeScript, los componentes `<Accordion>` y `<AccordionItem>`, el estado y la demo desde cero.
