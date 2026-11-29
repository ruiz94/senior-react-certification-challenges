import React, { useState } from 'react'

// ============================================================================
// RETO 3: TIMELINE & TIMELINESTEP CON REACT.CHILDREN
// Consulta las instrucciones completas en README.md
// ============================================================================

type TimelineStep = {
  children: React.ReactNode,
  title: string,
  timestamp?: string,
  badge?: string,
  isFirst?: boolean,
  isLast?: boolean,
  stepNumber?: number,
  status?: string,
  activeStep?: number,
  index?: number
}

type Timeline = {
  children: React.ReactNode,
  activeStep: number,
  orientation?: string,
  handleRegresarPaso: () => void,
  handleAvanzarPaso: (totalSteps: number) => void
}

const TimelineStep = ({ children, title, timestamp, badge, isFirst = false, isLast = false, stepNumber = 1, status, index = 0, activeStep = 1 }: TimelineStep) => {

  return <div role='listitem' style={{ display: 'flex' }} aria-current={index === activeStep ? 'step' : undefined}>
    <div className='line' style={{ width: '150px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <span>{stepNumber} - {status === 'error' ?
        '❌ Error' :
        index < activeStep ? '✅ Completed' :
          index === activeStep ? '🔵 Current' :
            '🔘 Upcoming'
      }
      </span>
      {!isLast && (
        <div style={{ width: '3px', background: index < activeStep ? 'green' : 'blue', height: '100%' }}></div>
      )}
    </div>
    <div className='body' style={{ marginLeft: '1rem', paddingBottom: '1rem' }}>
      <h2>{title} {badge && `--- ${badge}`}</h2>
      <span>{timestamp}</span>
      {children}
    </div>
  </div>
}

const Timeline = ({ children, activeStep, orientation = 'vertical', handleRegresarPaso, handleAvanzarPaso }: Timeline) => {
  const safeChildren = React.Children.toArray(children).filter(React.isValidElement);
  const totalSteps = safeChildren.length;



  return <div role='list'>
    <div>
      <button disabled={activeStep === 0} onClick={handleRegresarPaso}>Regresar Paso</button>
      <span style={{ margin: '0px 10px' }}>{activeStep + 1}</span>
      <button disabled={activeStep === totalSteps} onClick={() => handleAvanzarPaso(totalSteps)}>Avanzar paso</button>
    </div>
    {safeChildren.map((child, index) => {
      if (!React.isValidElement(child)) return null;

      return React.cloneElement(child as React.ReactElement<TimelineStep>, { isFirst: index === 0, isLast: index === totalSteps - 1, stepNumber: index + 1, activeStep, index });
    })}
  </div>
}

export function Problem() {
  const [activeStep, setActiveStep] = useState(0);
  const [isExpressDelivery, setIsExpressDelivery] = useState(true);

  const handleRegresarPaso = () => setActiveStep(prev => prev === 0 ? prev : prev - 1);
  const handleAvanzarPaso = (totalSteps: number) => setActiveStep(prev => prev === totalSteps ? prev : prev + 1);

  return (
    <div style={{ maxWidth: 680, margin: '2rem auto', fontFamily: 'system-ui, sans-serif' }}>
      <button onClick={() => setIsExpressDelivery(prev => !prev)}>Toggle Express Delivery</button>

      <Timeline activeStep={activeStep} orientation="vertical" handleRegresarPaso={handleRegresarPaso} handleAvanzarPaso={handleAvanzarPaso}>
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
    </div>
  );
}
