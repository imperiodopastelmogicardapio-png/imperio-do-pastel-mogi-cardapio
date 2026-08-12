import React from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  ShoppingBag,
  Clock,
  Calculator,
  UtensilsCrossed,
  Receipt,
  Tv,
  Truck,
  Bike,
  QrCode,
  PackageCheck,
  Boxes,
  Users,
  UserCheck,
  Heart,
  Megaphone,
  MessageSquare,
  DollarSign,
  BarChart3,
  UserCog,
  Share2,
  Settings,
  ShieldAlert,
} from 'lucide-react';

export type ActiveTab =
  | 'dashboard'
  | 'orders'
  | 'openOrders'
  | 'pdv'
  | 'tables'
  | 'commands'
  | 'kds'
  | 'delivery'
  | 'drivers'
  | 'digitalMenu'
  | 'products'
  | 'inventory'
  | 'customers'
  | 'crm'
  | 'loyalty'
  | 'marketing'
  | 'whatsapp'
  | 'financial'
  | 'reports'
  | 'employees'
  | 'integrations'
  | 'settings'
  | 'audit';

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, onCloseMobile }) => {
  const { user } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Painel Principal', icon: LayoutDashboard, perm: 'dashboard' },
    { id: 'orders', label: 'Central de Pedidos', icon: ShoppingBag, perm: 'orders' },
    { id: 'openOrders', label: 'Pedidos Abertos', icon: Clock, perm: 'orders', badge: 'Mesa/Comanda' },
    { id: 'pdv', label: 'Frente de Caixa (PDV)', icon: Calculator, perm: 'pdv', highlight: true },
    { id: 'tables', label: 'Mapa de Mesas', icon: UtensilsCrossed, perm: 'tables' },
    { id: 'commands', label: 'Comandas', icon: Receipt, perm: 'commands' },
    { id: 'kds', label: 'Cozinha (KDS)', icon: Tv, perm: 'kds' },
    { id: 'delivery', label: 'Gestão Delivery', icon: Truck, perm: 'delivery' },
    { id: 'drivers', label: 'Entregadores', icon: Bike, perm: 'delivery' },
    { id: 'digitalMenu', label: 'Cardápio Digital', icon: QrCode, perm: 'products' },
    { id: 'products', label: 'Produtos & Cardápio', icon: PackageCheck, perm: 'products' },
    { id: 'inventory', label: 'Controle de Estoque', icon: Boxes, perm: 'inventory' },
    { id: 'customers', label: 'Base de Clientes', icon: Users, perm: 'customers' },
    { id: 'crm', label: 'CRM & Segmentos', icon: UserCheck, perm: 'crm' },
    { id: 'loyalty', label: 'Fidelidade & Cashback', icon: Heart, perm: 'loyalty' },
    { id: 'marketing', label: 'Campanhas & Cupons', icon: Megaphone, perm: 'marketing' },
    { id: 'whatsapp', label: 'WhatsApp & Robô IA', icon: MessageSquare, perm: 'whatsapp' },
    { id: 'financial', label: 'Financeiro & DRE', icon: DollarSign, perm: 'financial' },
    { id: 'reports', label: 'Relatórios de Vendas', icon: BarChart3, perm: 'reports' },
    { id: 'employees', label: 'Equipe & Permissões', icon: UserCog, perm: 'employees' },
    { id: 'integrations', label: 'iFood & Marketplaces', icon: Share2, perm: 'integrations' },
    { id: 'settings', label: 'Configurações Loja', icon: Settings, perm: 'settings' },
    { id: 'audit', label: 'Auditoria & Logs', icon: ShieldAlert, perm: 'settings' },
  ];

  return (
    <aside
      className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-amber-950 border-r border-amber-900 text-amber-100 flex flex-col transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-amber-900 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white font-extrabold text-xl shadow-md border border-amber-400">
          🥟
        </div>
        <div>
          <h1 className="font-extrabold text-base text-amber-50 tracking-tight leading-none">Pastelaria Pro</h1>
          <p className="text-[11px] text-amber-400 font-medium mt-1">Gestão Completa PDV</p>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
        {navItems.map((item) => {
          // Check permission if user role is not admin
          if (user && user.role !== 'ADMIN') {
            const hasPerm = (user.permissions as any)?.[item.perm];
            if (!hasPerm) return null;
          }

          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as ActiveTab);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${
                isActive
                  ? 'bg-amber-600 text-white font-bold shadow-md shadow-amber-950/50'
                  : item.highlight
                  ? 'bg-amber-900/60 hover:bg-amber-800 text-amber-200 border border-amber-700/60 font-semibold'
                  : 'hover:bg-amber-900/50 text-amber-200/90 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.highlight ? 'text-amber-400' : 'text-amber-400/80'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-amber-800 text-amber-200 border border-amber-700">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-3 border-t border-amber-900 bg-amber-950/80 text-[11px] text-amber-400/80 flex items-center justify-between">
        <span>v2.5 Full Production</span>
        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
      </div>
    </aside>
  );
};
