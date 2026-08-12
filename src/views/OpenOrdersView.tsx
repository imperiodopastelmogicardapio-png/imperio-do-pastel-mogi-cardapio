import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Clock, Users, DollarSign, ShieldAlert, Utensils, Receipt } from 'lucide-react';

export const OpenOrdersView: React.FC = () => {
  const { currentStore } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchOpenOrders = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    apiFetch<any>(`/orders/open?storeId=${storeId}`)
      .then((res) => {
        setData(res);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchOpenOrders();
    const interval = setInterval(fetchOpenOrders, 10000);
    return () => clearInterval(interval);
  }, [currentStore]);

  if (loading) {
    return <div className="p-8 text-center text-neutral-500 animate-pulse">Carregando pedidos abertos...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Rule Notice */}
      <div className="bg-amber-50 border border-amber-300 p-4 rounded-xl flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-amber-900 leading-relaxed">
          <span className="font-bold">Regra de Contabilidade Financeira:</span> Pedidos abertos em Mesas e Comandas são
          valores parciais em atendimento e <span className="font-bold underline">não são contabilizados</span> no
          faturamento concluído do caixa até o encerramento da conta e quitação do pagamento.
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <div className="flex justify-between items-center text-xs font-bold text-neutral-500 uppercase">
            <span>Clientes em Atendimento</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-black text-amber-950 mt-2">{data?.openTablesAndCommandsCount || 0}</div>
          <div className="text-[11px] text-neutral-500 mt-1">Mesas e Comandas Ativas</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <div className="flex justify-between items-center text-xs font-bold text-neutral-500 uppercase">
            <span>Quantidade de Pedidos Abertos</span>
            <Clock className="w-4 h-4 text-orange-600" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">{data?.count || 0}</div>
          <div className="text-[11px] text-neutral-500 mt-1">Aguardando preparo ou consumo</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <div className="flex justify-between items-center text-xs font-bold text-neutral-500 uppercase">
            <span>Valor Parcial Total em Aberto</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-neutral-900 mt-2">
            R$ {(data?.totalOpenValue || 0).toFixed(2)}
          </div>
          <div className="text-[11px] text-neutral-500 mt-1">A receber na conclusão</div>
        </div>
      </div>

      {/* Active Open Accounts Table */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-xs p-5">
        <h3 className="font-extrabold text-base text-neutral-900 mb-1">Detalhamento das Contas Abertas</h3>
        <p className="text-xs text-neutral-500 mb-4">Acompanhe tempo decorrido, garçom responsável e itens parciais</p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 text-neutral-700 font-bold uppercase text-[10px] border-b border-neutral-200">
              <tr>
                <th className="p-3">Identificador</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Horário Abertura</th>
                <th className="p-3">Garçom</th>
                <th className="p-3">Itens Consumidos</th>
                <th className="p-3 text-right">Valor Parcial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {(data?.orders || []).map((o: any) => (
                <tr key={o.id} className="hover:bg-neutral-50">
                  <td className="p-3 font-bold text-amber-950 flex items-center gap-2">
                    {o.tableNumber ? (
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-black border border-amber-300">
                        Mesa {o.tableNumber}
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-black border border-purple-300">
                        Comanda {o.commandNumber || o.orderNumber}
                      </span>
                    )}
                  </td>
                  <td className="p-3 text-neutral-900 font-bold">{o.customerName}</td>
                  <td className="p-3 text-neutral-500">{new Date(o.createdAt).toLocaleTimeString('pt-BR')}</td>
                  <td className="p-3 text-neutral-700">{o.waiterName || 'Atendimento Direto'}</td>
                  <td className="p-3 text-neutral-600">
                    {o.items.map((i: any) => `${i.quantity}x ${i.productName}`).join(', ')}
                  </td>
                  <td className="p-3 text-right font-black text-amber-950">R$ {o.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
