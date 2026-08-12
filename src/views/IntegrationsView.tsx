import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Share2, CheckCircle2, RefreshCw, Download, AlertCircle } from 'lucide-react';

export const IntegrationsView: React.FC = () => {
  const { currentStore } = useAuth();
  const [ifoodConnected, setIfoodConnected] = useState(true);
  const [importedCatalog, setImportedCatalog] = useState<any[]>([]);
  const [loadingImport, setLoadingImport] = useState(false);

  const handleToggleIfood = async () => {
    const newStatus = !ifoodConnected;
    setIfoodConnected(newStatus);
    await apiFetch('/integrations/toggle', {
      method: 'POST',
      body: JSON.stringify({ provider: 'ifood', connected: newStatus, storeId: currentStore?.id }),
    });
  };

  const handleImportIfoodCatalog = async () => {
    setLoadingImport(true);
    try {
      const res = await apiFetch<{ catalog: any[] }>('/integrations/ifood/import-menu', {
        method: 'POST',
        body: JSON.stringify({ storeId: currentStore?.id }),
      });
      setImportedCatalog(res.catalog);
    } catch (e: any) {
      alert('Erro ao importar cardápio do iFood');
    } finally {
      setLoadingImport(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <Share2 className="w-5 h-5 text-red-600" />
            <span>Integrações iFood & Marketplaces</span>
          </h2>
          <p className="text-xs text-neutral-500">Conexão oficial com iFood e 99Food com importador seguro de cardápio</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* iFood Card */}
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 text-white font-extrabold flex items-center justify-center text-lg">
                iF
              </div>
              <div>
                <h3 className="font-extrabold text-base text-neutral-900">iFood Partner API</h3>
                <span className="text-xs text-neutral-500">Sincronização de pedidos e cardápio</span>
              </div>
            </div>

            <button
              onClick={handleToggleIfood}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                ifoodConnected ? 'bg-emerald-600 text-white' : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              {ifoodConnected ? 'Conectado' : 'Desconectado'}
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <button
              onClick={handleImportIfoodCatalog}
              disabled={loadingImport}
              className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-xs flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              <span>Importar Cardápio iFood para Revisão</span>
            </button>
          </div>
        </div>

        {/* 99Food Card */}
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-neutral-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-yellow-500 text-neutral-900 font-extrabold flex items-center justify-center text-lg">
                99
              </div>
              <div>
                <h3 className="font-extrabold text-base text-neutral-900">99Food Integration</h3>
                <span className="text-xs text-neutral-500">Gestão integrada de pedidos 99</span>
              </div>
            </div>

            <span className="px-3 py-1 rounded-lg text-xs font-bold bg-neutral-100 text-neutral-600">
              Pronto para Conectar
            </span>
          </div>
        </div>
      </div>

      {/* Imported iFood Items Review Table */}
      {importedCatalog.length > 0 && (
        <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs space-y-3">
          <h3 className="font-extrabold text-base text-neutral-900">Revisão do Cardápio Importado do iFood</h3>
          <p className="text-xs text-neutral-500">Verifique os preços e nomes antes de publicar no sistema</p>

          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 uppercase text-[10px] font-bold border-b border-neutral-200">
              <tr>
                <th className="p-3">Categoria</th>
                <th className="p-3">Produto</th>
                <th className="p-3">SKU</th>
                <th className="p-3">Preço iFood R$</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {importedCatalog.map((item, idx) => (
                <tr key={idx} className="hover:bg-neutral-50">
                  <td className="p-3 text-neutral-600">{item.category}</td>
                  <td className="p-3 font-bold text-neutral-900">{item.name}</td>
                  <td className="p-3 font-mono">{item.sku}</td>
                  <td className="p-3 font-black text-amber-950">R$ {item.price.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
