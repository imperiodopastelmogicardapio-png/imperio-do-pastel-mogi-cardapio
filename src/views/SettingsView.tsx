import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings, Store, Printer, QrCode, Shield, Bell, Save } from 'lucide-react';

export const SettingsView: React.FC = () => {
  const { currentStore } = useAuth();
  const [storeName, setStoreName] = useState(currentStore?.name || 'Império do Pastel');
  const [phone, setPhone] = useState('(11) 98888-7777');
  const [address, setAddress] = useState('Av. Principal das Nações, 1500 - Centro, Mogi das Cruzes - SP');
  const [cnpj, setCnpj] = useState('12.345.678/0001-90');
  const [autoPrintKds, setAutoPrintKds] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-600" />
            <span>Configurações Gerais do Estabelecimento</span>
          </h2>
          <p className="text-xs text-neutral-500">Dados da loja, impressoras térmicas, taxas e emissão fiscal</p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs"
        >
          <Save className="w-4 h-4" />
          <span>Salvar Alterações</span>
        </button>
      </div>

      {saved && (
        <div className="p-3 bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs rounded-xl">
          Configurações salvas com sucesso!
        </div>
      )}

      {/* Store Info */}
      <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs space-y-4 text-xs">
        <h3 className="font-extrabold text-base text-neutral-900 flex items-center gap-2">
          <Store className="w-5 h-5 text-amber-600" />
          <span>Informações da Unidade / Restaurante</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-neutral-700 mb-1">Nome Fantasia da Pastelaria:</label>
            <input
              type="text"
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full p-2.5 border border-neutral-300 rounded-lg font-bold text-amber-950"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-700 mb-1">Telefone WhatsApp do Estabelecimento:</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-2.5 border border-neutral-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-700 mb-1">CNPJ:</label>
            <input
              type="text"
              value={cnpj}
              onChange={(e) => setCnpj(e.target.value)}
              className="w-full p-2.5 border border-neutral-300 rounded-lg font-mono"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-700 mb-1">Endereço Completo:</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-2.5 border border-neutral-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* Thermal Printer Settings */}
      <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs space-y-4 text-xs">
        <h3 className="font-extrabold text-base text-neutral-900 flex items-center gap-2">
          <Printer className="w-5 h-5 text-amber-600" />
          <span>Impressão Térmica ESC/POS de Comandas (80mm / 58mm)</span>
        </h3>

        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={autoPrintKds}
              onChange={(e) => setAutoPrintKds(e.target.checked)}
              className="w-4 h-4 text-amber-600 rounded"
            />
            <span className="font-bold text-neutral-800">
              Imprimir automaticamente via impressora Spooler local ao aprovar pedido no PDV ou WhatsApp
            </span>
          </label>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block font-bold text-neutral-700 mb-1">Largura do Papel:</label>
              <select className="w-full p-2.5 border border-neutral-300 rounded-lg font-semibold">
                <option value="80mm">80mm (Bobina Padrão Caixas/Cozinha)</option>
                <option value="58mm">58mm (Bobina Pequena)</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Vias por Pedido:</label>
              <select className="w-full p-2.5 border border-neutral-300 rounded-lg font-semibold">
                <option value="1">1 Via (Caixa)</option>
                <option value="2">2 Vias (1 Cozinha + 1 Entrega)</option>
                <option value="3">3 Vias (Caixa + Cozinha + Entrega)</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
