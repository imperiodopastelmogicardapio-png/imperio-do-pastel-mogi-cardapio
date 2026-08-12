import React, { useState } from 'react';
import { Header } from './Header';
import { Sidebar, ActiveTab } from './Sidebar';
import { Menu } from 'lucide-react';

interface AppLayoutProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({ activeTab, setActiveTab, children }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-neutral-100 font-sans text-neutral-900 flex flex-col antialiased">
      <Header
        onOpenDigitalMenu={() => setActiveTab('digitalMenu')}
        onOpenWaiterModule={() => setActiveTab('tables')}
        onOpenKdsModule={() => setActiveTab('kds')}
      />

      <div className="flex-1 flex overflow-hidden relative">
        {/* Mobile Toggle Drawer Overlay */}
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-30 lg:hidden backdrop-blur-xs"
          />
        )}

        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 overflow-y-auto bg-neutral-50 flex flex-col relative">
          {/* Mobile Top Drawer Trigger Bar */}
          <div className="lg:hidden p-3 bg-white border-b border-neutral-200 flex items-center justify-between shadow-xs">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-lg bg-neutral-100 text-neutral-700 hover:bg-neutral-200 flex items-center gap-2 text-xs font-bold"
            >
              <Menu className="w-5 h-5 text-amber-700" />
              <span>Menu do Sistema</span>
            </button>
            <span className="text-xs font-bold text-amber-900 capitalize">{activeTab}</span>
          </div>

          <div className="flex-1 p-4 md:p-6 max-w-7xl w-full mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
};
