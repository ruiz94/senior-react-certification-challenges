import React, { useState } from 'react';
// ============================================================================
// RETO 2: ACCORDION CON REACT.CHILDREN & COMPOUND COMPONENTS
// Consulta las instrucciones completas en README.md
// ============================================================================

type AccordionItemType = {
  children: React.ReactNode,
  title: string,
  badge?: string,
  isOpen?: boolean,
  index?: number,
  onToggle?: () => void
}

type AccordionType = {
  children: React.ReactNode,
  allowMultiple?: boolean,
  defaultExpanded?: number[]
}

const AccordionItem = ({ children, title, badge, onToggle, isOpen, index }: AccordionItemType) => {
  return <div className='accordion-item'>
    <button
      style={{ border: 'none', borderBottom: '1px solid black', width: '100%', textAlign: 'left', cursor: 'pointer' }}
      onClick={onToggle}
      aria-expanded={isOpen}
      aria-controls={`accordion-panel-${index}`}
      id={`accordion-header-${index}`}
    >
      {title} {badge && `-- ${badge}`} {!isOpen ? '🔼' : '🔽'}
    </button>
    <div role='region' id={`accordion-panel-${index}`} aria-labelledby={`accordion-header-${index}`} className='accordion-body' style={{ display: isOpen ? 'flex' : 'none' }}>{children}</div>
  </div>;
}

const Accordion = ({ children, allowMultiple = false, defaultExpanded = [0] }: AccordionType) => {
  const [itemsExpanded, setItemExpanded] = useState(defaultExpanded);
  const safeChildren = React.Children.toArray(children).filter(React.isValidElement);

  const onToggle = (index: number) => {
    setItemExpanded(prev => {

      const isOpen = prev.includes(index);
      if (!allowMultiple && isOpen) return []
      if (!allowMultiple && !isOpen) return [index]
      return isOpen ? prev.filter(i => i !== index) : [...prev, index]
    })
  }

  const toggleTodos = () => {
    if (itemsExpanded.length > 0) {
      setItemExpanded([]);
    } else {
      const accordionIDs = safeChildren.map((_, index) => index);
      setItemExpanded(accordionIDs);
    }
  }

  return (
    <div>
      {allowMultiple && <button onClick={toggleTodos}>{itemsExpanded.length > 0 ? 'Colapsar Todos' : 'Expandir Todos'}</button>}

      {safeChildren.map((child, index) => {
        if (!React.isValidElement(child)) return null;
        const isOpen = itemsExpanded.includes(index);
        return React.cloneElement(child, { onToggle: () => onToggle(index), isOpen, index });
      })}
    </div>
  )
}

export function Problem() {
  const [isEnterprise, setIsEnterprise] = useState(true);
  return (
    <div style={{ maxWidth: 680, margin: '2rem auto', fontFamily: 'system-ui, sans-serif' }}>
      <button onClick={() => setIsEnterprise(prev => !prev)}>Toggle Enterprise</button>
      <Accordion allowMultiple={true} defaultExpanded={[0]}>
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
    </div>
  );
}
