import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RealtimeProvider } from './context/RealtimeContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { PinModal } from './components/common/PinModal';

// Views
import { DashboardView } from './views/DashboardView';
import { OrdersView } from './views/OrdersView';
import { OpenOrdersView } from './views/OpenOrdersView';
import { PdvView } from './views/PdvView';
import { TablesView } from './views/TablesView';
import { KdsView } from './views/KdsView';
import { DeliveryView } from './views/DeliveryView';
import { DigitalMenuView } from './views/DigitalMenuView';
import { ProductsView } from './views/ProductsView';
import { InventoryView } from './views/InventoryView';
import { CrmView } from './views/CrmView';
import { WhatsAppView } from './views/WhatsAppView';
import { FinancialView } from './views/FinancialView';
import { EmployeesView } from './views/EmployeesView';
import { IntegrationsView } from './views/IntegrationsView';
import { SettingsView } from './views/SettingsView';
import { AuditView } from './views/AuditView';

const MainAppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [showPublicMenu, setShowPublicMenu] = useState<boolean>(false);
  const { currentEmployee, showPinModal, setShowPinModal, setPendingTab } = useAuth();

  // Check URL query for direct public customer menu mode
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('menu') === 'true' || params.get('table')) {
      setShowPublicMenu(true);
    }
  }, []);

  // If customer is opening digital QR menu standalone
  if (showPublicMenu) {
    return (
      <div className="min-h-screen bg-amber-50/50">
        <header className="bg-amber-950 text-white p-4 shadow-md flex justify-between items-center sticky top-0 z-40">
          <div>
            <h1 className="text-lg font-extrabold text-amber-300">Império do Pastel</h1>
            <p className="text-xs text-amber-200">Cardápio Digital & Pedido na Mesa / Delivery</p>
          </div>
          <button
            onClick={() => setShowPublicMenu(false)}
            className="px-3 py-1.5 bg-amber-800 hover:bg-amber-700 text-amber-100 rounded-lg font-bold text-xs"
          >
            Acessar Sistema ERP
          </button>
        </header>

        <main className="max-w-4xl mx-auto p-4">
          <DigitalMenuView />
        </main>
      </div>
    );
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
      case 'reports':
        return <DashboardView />;
      case 'orders':
        return <OrdersView />;
      case 'openOrders':
        return <OpenOrdersView />;
      case 'pdv':
        return <PdvView />;
      case 'tables':
      case 'commands':
        return <TablesView />;
      case 'kds':
        return <KdsView />;
      case 'delivery':
      case 'drivers':
        return <DeliveryView />;
      case 'digitalMenu':
        return <DigitalMenuView />;
      case 'products':
        return <ProductsView />;
      case 'inventory':
        return <InventoryView />;
      case 'customers':
      case 'crm':
      case 'loyalty':
      case 'marketing':
        return <CrmView />;
      case 'whatsapp':
        return <WhatsAppView />;
      case 'financial':
        return <FinancialView />;
      case 'employees':
        return <EmployeesView />;
      case 'integrations':
        return <IntegrationsView />;
      case 'settings':
        return <SettingsView />;
      case 'audit':
        return <AuditView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900 font-sans flex flex-col antialiased">
      <Header />

      <div className="flex flex-1 relative overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        <main className="flex-1 p-4 md:p-6 overflow-y-auto max-h-[calc(100vh-64px)] custom-scrollbar">
          {renderActiveView()}
        </main>
      </div>

      {showPinModal && (
        <PinModal
          onSuccess={() => {
            setShowPinModal(false);
          }}
          onCancel={() => {
            setShowPinModal(false);
            setPendingTab(null);
          }}
        />
      )}
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <RealtimeProvider>
        <MainAppContent />
      </RealtimeProvider>
    </AuthProvider>
  );
}
