import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRealtime } from '../../context/RealtimeContext';
import { Store as StoreIcon, Bell, User as UserIcon, ExternalLink, ShieldCheck, ChevronDown, Sparkles } from 'lucide-react';

interface HeaderProps {
  onOpenDigitalMenu: () => void;
  onOpenWaiterModule: () => void;
  onOpenKdsModule: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenDigitalMenu, onOpenWaiterModule, onOpenKdsModule }) => {
  const { user, currentStore, stores, setStore, logout } = useAuth();
  const { unreadNotificationsCount, clearNotifications } = useRealtime();
  const [showStoreDropdown, setShowStoreDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="h-16 bg-amber-900 border-b border-amber-800 text-amber-50 px-4 flex items-center justify-between sticky top-0 z-30 shadow-md">
      {/* Left: Store Branding & Switcher */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <button
            onClick={() => setShowStoreDropdown(!showStoreDropdown)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-950 border border-amber-700/60 text-sm font-semibold transition-all"
          >
            <StoreIcon className="w-4 h-4 text-amber-400" />
            <span className="truncate max-w-[180px] sm:max-w-[260px]">{currentStore?.name || 'Pastelaria Pro'}</span>
            <ChevronDown className="w-4 h-4 text-amber-300 ml-1" />
          </button>

          {showStoreDropdown && (
            <div className="absolute top-full left-0 mt-2 w-72 bg-amber-950 border border-amber-700 rounded-xl shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95">
              <div className="text-xs uppercase font-bold tracking-wider text-amber-400 px-3 py-1 mb-1">
                Lojas Cadastradas ({stores.length})
              </div>
              {stores.map((st) => (
                <button
                  key={st.id}
                  onClick={() => {
                    setStore(st);
                    setShowStoreDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center justify-between transition-colors ${
                    st.id === currentStore?.id ? 'bg-amber-800 font-bold text-white' : 'hover:bg-amber-900/60 text-amber-200'
                  }`}
                >
                  <span className="truncate">{st.name}</span>
                  {st.id === currentStore?.id && <span className="text-xs bg-amber-600 px-2 py-0.5 rounded-full">Atual</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <span className="hidden md:inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-700/80 text-emerald-300 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Loja Aberta
        </span>
      </div>

      {/* Right Actions & User Profile */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Launch Shortcuts */}
        <button
          onClick={onOpenKdsModule}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-orange-700 hover:bg-orange-600 text-white font-semibold text-xs transition-colors shadow-xs"
          title="Abrir Tela de Cozinha KDS"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-200" />
          <span>KDS Cozinha</span>
        </button>

        <button
          onClick={onOpenWaiterModule}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-800 hover:bg-amber-700 text-amber-100 font-medium text-xs border border-amber-700 transition-colors"
          title="Abrir Módulo de Garçom"
        >
          <span>Módulo Garçom</span>
        </button>

        <button
          onClick={onOpenDigitalMenu}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-700 hover:bg-amber-600 text-amber-50 font-semibold text-xs border border-amber-600/80 shadow-xs transition-all"
          title="Ver Cardápio Digital do Cliente"
        >
          <ExternalLink className="w-3.5 h-3.5 text-amber-200" />
          <span className="hidden sm:inline">Cardápio Digital</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              if (unreadNotificationsCount > 0) clearNotifications();
            }}
            className="p-2 rounded-lg hover:bg-amber-800 text-amber-200 hover:text-white transition-colors relative"
            title="Notificações"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white font-bold text-[10px] flex items-center justify-center animate-bounce">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute top-full right-0 mt-2 w-80 bg-amber-950 border border-amber-800 rounded-xl shadow-2xl p-3 z-50 animate-in fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-amber-800 mb-2">
                <span className="font-bold text-sm text-amber-100">Central de Notificações</span>
                <span className="text-xs text-amber-400">Em Tempo Real</span>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                <div className="p-2.5 bg-amber-900/40 rounded-lg text-xs text-amber-200 border border-amber-800/60">
                  <p className="font-bold text-white">🥟 Novo Pedido Recebido #1001</p>
                  <p className="text-amber-300 mt-0.5">Cardápio Digital - R$ 49,20 (Gabriel Martins)</p>
                  <span className="text-[10px] text-amber-400 block mt-1">Há 2 minutos</span>
                </div>
                <div className="p-2.5 bg-amber-900/40 rounded-lg text-xs text-amber-200 border border-amber-800/60">
                  <p className="font-bold text-white">✅ Pagamento PIX Confirmado</p>
                  <p className="text-amber-300 mt-0.5">Pedido #1001 quitado com sucesso via Webhook</p>
                  <span className="text-[10px] text-amber-400 block mt-1">Há 5 minutos</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Info & Logout */}
        <div className="flex items-center gap-2 pl-2 border-l border-amber-800">
          <div className="w-8 h-8 rounded-full bg-amber-700 border border-amber-500 flex items-center justify-center text-amber-100 font-bold text-xs">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
          </div>
          <div className="hidden lg:block text-xs">
            <p className="font-semibold text-amber-100 leading-tight">{user?.name || 'Administrador'}</p>
            <p className="text-amber-400 text-[10px]">{user?.role || 'ADMIN'}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
