import React, {
  createContext,
  useContext,
  useState,
  useTransition,
  type ReactNode,
} from 'react';

// ============================================================================
// 1. Contexto para compartir estado entre Tabs y Tab (Patrón Compound Component)
// ============================================================================
export interface TabsContextType {
  activeTab: number;
  setActiveTab: (index: number) => void;
  isPending: boolean;
}

const TabsContext = createContext<TabsContextType | null>(null);

export function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tab must be used within a <Tabs> component');
  }
  return context;
}

// ============================================================================
// 2. Componente <Tab>
// ============================================================================
export interface TabProps {
  name: string;
  children: ReactNode;
  /** Inyectado opcionalmente por cloneElement */
  isActive?: boolean;
  /** Inyectado opcionalmente por cloneElement */
  index?: number;
}

export function Tab({ name, children, isActive, index }: TabProps) {
  // Soporta tanto recibir props inyectadas por React.cloneElement
  // como consumir el contexto de TabsContext directamente.
  const context = useContext(TabsContext);

  // Si se inyectó isActive por cloneElement se usa; si no, se compara con context.activeTab
  const isCurrentActive =
    typeof isActive === 'boolean'
      ? isActive
      : context !== null && typeof index === 'number'
        ? context.activeTab === index
        : false;

  // Si este Tab no está activo, no renderiza su contenido
  if (!isCurrentActive) {
    return null;
  }

  return (
    <div
      role="tabpanel"
      id={`panel-${index ?? name}`}
      aria-labelledby={`tab-${index ?? name}`}
      className="tab-panel-content"
      style={{
        padding: '1rem',
        background: '#ffffff',
        borderRadius: 8,
        border: '1px solid #e2e8f0',
        marginTop: '0.75rem',
      }}
    >
      {children}
    </div>
  );
}

// ============================================================================
// 3. Componente <Tabs>
// ============================================================================
export interface TabsProps {
  defaultTab?: number;
  children: ReactNode;
  className?: string;
}

export function Tabs({ defaultTab = 0, children, className = '' }: TabsProps) {
  const [activeTab, setActiveTab] = useState<number>(defaultTab);
  const [isPending, startTransition] = useTransition();

  // Cambio de Tab con soporte para Concurrent Suspense:
  // Si el contenido del nuevo Tab suspende (carga asíncrona, lazy o use(promise)),
  // startTransition le indica a React que no desmonte los Tabs ni muestre
  // el <Suspense fallback> exterior ("flash of fallback").
  // El tab actual se mantiene visible hasta que el nuevo tab esté listo.
  const handleTabChange = (index: number) => {
    if (index === activeTab) return;
    startTransition(() => {
      setActiveTab(index);
    });
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab: handleTabChange, isPending }}>
      <div className={`tabs-container ${className}`}>
        {/* 1. Header / Tablist de navegación generado con React.Children.map */}
        <div
          role="tablist"
          className="tabs-nav"
          style={{
            display: 'flex',
            gap: '0.5rem',
            borderBottom: '2px solid #e2e8f0',
            paddingBottom: '0.5rem',
          }}
        >
          {React.Children.map(children, (child, index) => {
            // Validamos que el nodo hijo sea un elemento React válido
            if (!React.isValidElement<TabProps>(child)) {
              return null;
            }

            const isActive = index === activeTab;
            const tabName = child.props.name || `Tab ${index + 1}`;

            return (
              <button
                key={index}
                role="tab"
                id={`tab-${index}`}
                aria-selected={isActive}
                aria-controls={`panel-${index}`}
                onClick={() => handleTabChange(index)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px 6px 0 0',
                  border: 'none',
                  background: isActive ? '#0284c7' : '#f1f5f9',
                  color: isActive ? '#ffffff' : '#475569',
                  fontWeight: isActive ? 600 : 500,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  position: 'relative',
                }}
              >
                {tabName}
                {isPending && isActive && (
                  <span style={{ marginLeft: 6, fontSize: '0.8rem' }}>⏳</span>
                )}
              </button>
            );
          })}
        </div>

        {/* 2. Área de Contenido: Inyección de isActive e index mediante React.cloneElement */}
        <div
          className="tabs-viewport"
          style={{
            opacity: isPending ? 0.6 : 1,
            transition: 'opacity 0.2s ease',
          }}
        >
          {React.Children.map(children, (child, index) => {
            if (!React.isValidElement<TabProps>(child)) {
              return null;
            }

            // Inyectamos las props al hijo mediante React.cloneElement
            return React.cloneElement(child, {
              isActive: index === activeTab,
              index,
            });
          })}
        </div>
      </div>
    </TabsContext.Provider>
  );
}
