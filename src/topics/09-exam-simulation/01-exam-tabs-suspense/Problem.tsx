import {
  getExamReportPromise,
  resetExamReportCache,
  type ExamReportData,
} from './api';
import React, { createContext, Suspense, useContext, useState, use, useTransition, useOptimistic } from "react";

type Tab = {
  children: React.ReactNode,
  name: string,
  index?: number
}

const Tab = ({ children, index }: Tab) => {
  const { activeTab, isPending } = useTabsContext();
  if (activeTab !== index) return null;

  return <div
    role="tabpanel"
    id={`tabpanel-${index}`}
    aria-labelledby={`tab-${index}`}
    style={{ opacity: isPending ? '0.6' : '1' }}
  >
    {children}
  </div>;
}

type Tabs = {
  children: React.ReactNode,
  defaultTab?: number
}

type TabsContext = {
  activeTab: number,
  selectTab: (index: number) => void,
  isPending: boolean
}
const TabsContext = createContext<TabsContext | null>(null);

const useTabsContext = () => {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs context must be used inside a provider')
  }
  return context;
}

const Tabs = ({ children, defaultTab = 0 }: Tabs) => {
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState(defaultTab);
  const validChildren = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<Tab>[];

  const safeActiveTab = activeTab >= 0 && activeTab < validChildren.length ? activeTab : 0;
  const [optimisticTab, setOptimisticTab] = useOptimistic(safeActiveTab);

  const handleChangeTab = (index: number) => {
    startTransition(() => {
      setOptimisticTab(index);
      setActiveTab(index);
    })
  }

  return <TabsContext.Provider value={{ activeTab: safeActiveTab, selectTab: handleChangeTab, isPending }}>
    <div>
      <div role="tablist">
        {validChildren.map((child, index) => {
          const isActive = safeActiveTab === index;
          return <button
            key={index}
            aria-selected={isActive}
            role="tab"
            aria-controls={`tabpanel-${index}`}
            id={`tab-${index}`}
            onClick={() => handleChangeTab(index)}
            style={{
              border: '1px solid black',
              padding: '5px 15px',
              margin: '0px 5px',
              cursor: 'pointer',
              backgroundColor: isActive ? 'green' : 'white',
              color: isActive ? 'white' : 'black'
            }}
          >{child.props.name} {optimisticTab === index && isPending && '⏳'}</button>
        })}
      </div>
      {validChildren.map((child, index) => {
        return React.cloneElement(child, { index });
      })}
    </div>
  </TabsContext.Provider>
}

const InteractiveCounter = () => {
  const { selectTab } = useTabsContext();
  return <div>
    <h2>Interactive Counter</h2>
    <button onClick={() => selectTab(3)}>Ir a Async Report</button>
  </div>
}

const AsyncExamReport = () => {
  const report: ExamReportData = use(getExamReportPromise());
  console.log(report);
  return <div>
    <h2>Async Exam Report</h2>
    <p>Average Render MS: {report.averageRenderMs}</p>
    <p>Candidate Level: {report.candidateLevel}</p>
    <p>Passed Checks: {report.passedChecks}</p>
    <p>Generated At: {report.generatedAt}</p>
    <p>Highlights</p>
    <ul>
      {
        report.highlights.map(item => <li key={item}>{item}</li>)
      }
    </ul>
  </div>
}

export function Problem() {
  const [showExtraTab, setShowExtraTab] = useState(true);
  return (
    <div style={{ padding: '1.5rem', color: '#64748b' }}>
      <button onClick={() => setShowExtraTab(prev => !prev)}>{showExtraTab ? 'Hide Bonus' : 'Show Bonus'}</button>
      <button onClick={resetExamReportCache}>Reiniciar Caché Async</button>
      <Suspense fallback={<div>Loading...</div>}>
        <Tabs defaultTab={0}>
          <Tab name="tab1">Tab 1</Tab>
          <Tab name="tab2">{0}</Tab>
          <Tab name="tab3">
            <InteractiveCounter />
          </Tab>
          <Tab name="Async Report">
            <AsyncExamReport />
          </Tab>
          {showExtraTab && (
            <Tab name="Bonus">Contenido condicional</Tab>
          )}
        </Tabs>
      </Suspense>
    </div>
  );
}
