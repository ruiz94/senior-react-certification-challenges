Crear un menu de tabs

yo tenía que crear la funcionalidad para adaptar a esta estructura: 
<Suspense fallback={<div>Loading...</div>}>
    <Tabs defaultTab={0}>
        <Tab name="tab1">Tab 1</Tab>
        <Tab name="tab2">Tab 2</Tab>
        <Tab name="tab3">Tab 3</Tab>
    </Tabs>
</Suspense>

los Tab podían aceptar cualquier tipo de children, text , numeros, componentes , html etc.
ME recomendaban usar context, Children.map y React.cloneElement.
Cada que daba click en el un tab, este tenía que mostrar el contendio correspondiente, además de marcarse como activo el tab clickeado. Y soportar suspense. el Suspense estaba por al redero de Tabs.