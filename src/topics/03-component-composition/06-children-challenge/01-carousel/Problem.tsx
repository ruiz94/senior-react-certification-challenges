import React, { useState, createContext, useContext, useEffect } from 'react'
// ============================================================================
// RETO 1: CAROUSEL CON REACT.CHILDREN
// Consulta las instrucciones completas en README.md
// ============================================================================

const Nanigation = () => {
  const { totalSlides, setIndex, index } = useCarouselContext();

  const handlePrevious = () => {
    if (index <= 0) return;
    setIndex(index - 1)
  }

  const handleNext = () => {
    if (totalSlides - 1 <= index) return;
    setIndex(index + 1);
  }

  return <div className='navigation'>
    Paso: {index + 1} de {totalSlides},
    <button disabled={index <= 0} onClick={handlePrevious}>Previous</button>
    <button disabled={totalSlides - 1 <= index} onClick={handleNext}>Next</button>
  </div>
}
const Slide = ({ title, badge, children, idx }: { title: string, badge?: string, children: React.ReactNode, idx?: number }) => {
  const { index } = useCarouselContext();
  const isActive = index === idx;
  if (!isActive) return null;
  return children
}

const Carousel = ({ children, defaultIndex = 0, autoPlay = false, interval = 1000 }) => {
  const [index, setIndex] = useState(defaultIndex);
  const [isPaused, setIsPaused] = useState(false);
  const validChildren = React.Children.toArray(children).filter(React.isValidElement);
  const totalSlides = validChildren.length;
  const safeIndex = totalSlides > 0 ? Math.min(index, totalSlides - 1) : 0;

  useEffect(() => {
    if (!autoPlay || isPaused || totalSlides <= 1) return;

    const int = setInterval(() => {
      setIndex((prev) => (prev + 1) % totalSlides);
    }, interval)

    return () => {
      clearInterval(int);
    }
  }, [autoPlay, interval, totalSlides, isPaused])

  return <div onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
    <carouselContext.Provider value={{ index: safeIndex, setIndex, totalSlides }}>
      {React.Children.toArray(children).map((child, idx) => {
        console.log(child, React.isValidElement(child))
        if (!React.isValidElement(child)) return null;
        return React.cloneElement(child, { idx });
      })}
      {React.Children.toArray(children).map((child, idx) => {
        console.log(child, React.isValidElement(child))
        if (!React.isValidElement(child)) return null;
        const title = child.props.title;
        const badge = child.props.badge;
        return <button key={`pildora-${idx}`} style={{ fontWeight: idx === index ? "bold" : "normal" }} aria-current={idx === index} onClick={() => setIndex(idx)}>{title} {badge}</button>
      })}
      <Nanigation />
    </carouselContext.Provider>
  </div>
}

type CarouselContext = {
  index: number,
  setIndex: (index: number) => void,
  totalSlides: number
}

const carouselContext = createContext<CarouselContext | null>(null);

const useCarouselContext = () => {
  const context = useContext(carouselContext);
  if (!context) {
    throw new Error('useCarouselContext must be use withing a context provider')
  }
  return context;
}

export function Problem() {
  const [showBillingSlide, setShowBillingSlide] = useState(true);

  return <div className="carousel">
    <button onClick={() => { setShowBillingSlide(prev => !prev) }}>{showBillingSlide ? "Ocultar Billing Slide" : "Mostrar Billing Slide"}</button>
    <Carousel defaultIndex={0} autoPlay={true} interval={4000}>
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
  </div>
}
