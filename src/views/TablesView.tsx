import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Table, Command } from '../types';
import { UtensilsCrossed, Receipt, User, Clock, ArrowRightLeft, DollarSign, Plus, Check } from 'lucide-react';

export const TablesView: React.FC = () => {
  const { currentStore } = useAuth();
  const [tables, setTables] = useState<Table[]>([]);
  const [commands, setCommands] = useState<Command[]>([]);
  const [activeTab, setActiveTab] = useState<'MESAS' | 'COMANDAS'>('MESAS');

  // Transfer modal
  const [selectedTableForTransfer, setSelectedTableForTransfer] = useState<Table | null>(null);
  const [targetTableNum, setTargetTableNum] = useState<string>('');

  const fetchTables = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    Promise.all([
      apiFetch<Table[]>(`/tables?storeId=${storeId}`),
      apiFetch<Command[]>(`/tables/commands?storeId=${storeId}`),
    ]).then(([tbls, cmds]) => {
      setTables(tbls);
      setCommands(cmds);
    });
  };

  useEffect(() => {
    fetchTables();
  }, [currentStore]);

  const handleTransferTable = async () => {
    if (!selectedTableForTransfer || !targetTableNum) return;
    try {
      await apiFetch(`/tables/${selectedTableForTransfer.id}/transfer`, {
        method: 'POST',
        body: JSON.stringify({ targetTableNumber: targetTableNum }),
      });
      setSelectedTableForTransfer(null);
      setTargetTableNum('');
      fetchTables();
    } catch (e: any) {
      alert(e.message || 'Erro ao transferir mesa.');
    }
  };

  const handleCloseTable = async (tableId: string) => {
    if (!confirm('Deseja realmente fechar e quitar esta mesa?')) return;
    try {
      await apiFetch(`/tables/${tableId}/close`, { method: 'POST', body: JSON.stringify({ payments: [] }) });
      fetchTables();
    } catch (e: any) {
      alert(e.message || 'Erro ao fechar mesa.');
    }
  };

  return (
    <div className="space-y-6">
      {/* View Switcher */}
      <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-neutral-200 shadow-xs">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <UtensilsCrossed className="w-5 h-5 text-amber-600" />
            <span>Mapa Visual de Atendimento</span>
          </h2>
          <p className="text-xs text-neutral-500">Acompanhamento e controle de Mesas e Comandas em tempo real</p>
        </div>

        <div className="flex items-center gap-2 bg-neutral-100 p-1 rounded-lg border border-neutral-200 text-xs font-bold">
          <button
            onClick={() => setActiveTab('MESAS')}
            className={`px-4 py-2 rounded-md transition-all ${
              activeTab === 'MESAS' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600'
            }`}
          >
            Mesas ({tables.length})
          </button>
          <button
            onClick={() => setActiveTab('COMANDAS')}
            className={`px-4 py-2 rounded-md transition-all ${
              activeTab === 'COMANDAS' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600'
            }`}
          >
            Comandas ({commands.length})
          </button>
        </div>
      </div>

      {activeTab === 'MESAS' ? (
        /* Mesas Visual Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {tables.map((t) => {
            const isOccupied = t.status === 'OCUPADA' || t.status === 'AGUARDANDO_FECHAMENTO';

            return (
              <div
                key={t.id}
                className={`p-4 rounded-xl border flex flex-col justify-between transition-all hover:shadow-md ${
                  isOccupied ? 'bg-amber-50/80 border-amber-300' : 'bg-white border-neutral-200'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-black text-base text-neutral-900">Mesa {t.number}</span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        isOccupied ? 'bg-amber-200 text-amber-900' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>

                  {isOccupied ? (
                    <div className="space-y-1 text-xs text-neutral-700">
                      <div className="font-bold text-amber-950 truncate">{t.customerName}</div>
                      <div className="text-[11px] text-neutral-500">Garçom: {t.waiterName}</div>
                      <div className="font-black text-amber-900 mt-2 text-sm">
                        R$ {(t.totalAmount || 0).toFixed(2)}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-neutral-400 py-4 text-center">Capacidade: {t.capacity} pessoas</div>
                  )}
                </div>

                {isOccupied && (
                  <div className="pt-3 border-t border-amber-200/80 mt-3 flex items-center justify-between gap-1 text-[11px]">
                    <button
                      onClick={() => setSelectedTableForTransfer(t)}
                      className="p-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold rounded flex items-center gap-1"
                      title="Transferir Mesa"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleCloseTable(t.id)}
                      className="flex-1 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded text-center"
                    >
                      Fechar Cuenta
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Comandas List */
        <div className="bg-white rounded-xl border border-neutral-200 p-5 shadow-xs">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-base text-neutral-900">Comandas de Balcão</h3>
            <button
              onClick={() => {
                const name = prompt('Nome do cliente para a comanda:');
                if (name) {
                  apiFetch('/tables/commands', {
                    method: 'POST',
                    body: JSON.stringify({ customerName: name, storeId: currentStore?.id }),
                  }).then(fetchTables);
                }
              }}
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Abrir Comanda</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {commands.map((c) => (
              <div key={c.id} className="p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-1 text-xs">
                <div className="flex justify-between font-black text-purple-950">
                  <span>Comanda #{c.number}</span>
                  <span className="text-[10px] bg-purple-200 text-purple-900 px-2 py-0.5 rounded-full">{c.status}</span>
                </div>
                <div className="font-bold text-neutral-900">{c.customerName}</div>
                <div className="font-black text-purple-900 pt-2 border-t border-purple-200">
                  Total: R$ {(c.totalAmount || 0).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transfer Table Modal */}
      {selectedTableForTransfer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl p-5 max-w-sm w-full space-y-4">
            <h3 className="font-extrabold text-base text-amber-950">
              Transferir Mesa {selectedTableForTransfer.number}
            </h3>
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">Número da Mesa de Destino:</label>
              <input
                type="text"
                placeholder="Ex: 5"
                value={targetTableNum}
                onChange={(e) => setTargetTableNum(e.target.value)}
                className="w-full p-2 border border-neutral-300 rounded-lg text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setSelectedTableForTransfer(null)} className="px-3 py-1.5 text-xs font-bold">
                Cancelar
              </button>
              <button
                onClick={handleTransferTable}
                className="px-4 py-1.5 bg-amber-600 text-white font-bold rounded-lg text-xs"
              >
                Confirmar Transferência
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
