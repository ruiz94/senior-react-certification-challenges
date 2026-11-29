# Reto 1: `<Carousel>` & `<Slide>` con la API de `React.Children`

> **Objetivo:** Construir un componente de carrusel/slideshow completamente reutilizable desde cero utilizando **`React.Children`** (`Children.map` o `Children.toArray`) y **`React.cloneElement`** (o Context).

---

## 🎯 El Escenario

Te han solicitado crear un carrusel interactivo para el Onboarding de nuevos clientes en una plataforma SaaS. 

El desarrollador que use tu componente debe poder declarar las diapositivas de forma totalmente declarativa:

```tsx
<Carousel defaultIndex={0} autoPlay={false} interval={4000}>
  <Slide title="Bienvenida" badge="Paso 1">
    <h3>Bienvenido a Titan Cloud</h3>
    <p>La plataforma integral para gestión de microservicios.</p>
  </Slide>

  <Slide title="Seguridad 2FA" badge="Recomendado">
    <div className="security-card">
      <h4>Protege tu cuenta</h4>
      <input type="checkbox" /> Activar autenticación multifactor
    </div>
  </Slide>

  {/* Diapositiva condicional: debe manejarse de forma segura */}
  {showBillingSlide && (
    <Slide title="Facturación" badge="PRO">
      <h4>Detalles de Suscripción</h4>
      <p>Selecciona tu plan empresarial.</p>
    </Slide>
  )}

  <Slide title="Finalizar">
    <h4>¡Todo Listo!</h4>
    <p>Comienza a explorar tu nuevo workspace.</p>
  </Slide>
</Carousel>
```

---

## 📋 Requerimientos y Criterios de Aceptación

### 1. Manipulación de `children` con `React.Children`
- [ ] **Filtrado seguro:** El componente `<Carousel>` debe validar los nodos hijos con `React.isValidElement(child)` y soportar condicionales (`{showBillingSlide && <Slide />}`). Si una condición evalúa a `false`, `null` o `undefined`, no debe romperse ni contarse como slide.
- [ ] **Inspección de Props:** `<Carousel>` debe inspeccionar cada `<Slide>` para leer `child.props.title` y `child.props.badge`.

### 2. Controles de Navegación (Prev / Next)
- [ ] Incluir un botón **"← Anterior"** y un botón **"Siguiente →"**.
- [ ] **Límites de navegación:**
  - El botón "Anterior" debe estar deshabilitado (`disabled`) cuando el slide activo sea el primero (`currentIndex === 0`).
  - El botón "Siguiente" debe estar deshabilitado (`disabled`) cuando el slide activo sea el último (`currentIndex === totalSlides - 1`).
- [ ] Mostrar un contador del progreso visual (ejemplo: `Paso 2 de 4`).

### 3. Barra de Indicadores / Píldoras (Thumbnails)
- [ ] Renderizar una barra inferior con un botón/píldora por cada `<Slide>`.
- [ ] Cada píldora debe mostrar el `title` del slide y, si existe, el `badge`.
- [ ] La píldora activa debe tener estilos destacados y el atributo accesible `aria-current="true"`.
- [ ] Al hacer clic en cualquier píldora, el carrusel debe saltar directamente a ese slide.

### 4. Renderizado del Slide Activo
- [ ] Solo el slide activo debe mostrar su contenido en el visor (viewport).
- [ ] `<Slide>` debe aceptar cualquier tipo de `children` (texto, números, HTML, componentes interactivos con estado propio).
- [ ] Implementar la comunicación usando **`React.cloneElement`** (inyectando `isActive`, `index`, etc.) o mediante un **`CarouselContext`**.

### 5. Bonus Senior (Opcional)
- [ ] Si `autoPlay={true}`, avanzar automáticamente cada `interval` milisegundos (por defecto 3000ms), limpiando el temporizador al desmontar o pausándolo si el usuario pasa el mouse por encima (`onMouseEnter` / `onMouseLeave`).

---

## 📁 Archivo para Trabajar
- Edita el archivo: [`src/topics/03-component-composition/06-children-challenge/01-carousel/Problem.tsx`](./Problem.tsx)

> **Nota:** Este archivo está en blanco para que implementes `<Carousel>`, `<Slide>`, sus interfaces TypeScript y la demo desde cero.
