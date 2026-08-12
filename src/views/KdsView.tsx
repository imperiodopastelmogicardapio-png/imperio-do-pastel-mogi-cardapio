import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRealtime } from '../context/RealtimeContext';
import { KdsTicket } from '../types';
import { Tv, Clock, CheckCircle2, AlertTriangle, Play, Sparkles } from 'lucide-react';

export const KdsView: React.FC = () => {
  const { currentStore } = useAuth();
  const { lastEvent } = useRealtime();
  const [tickets, setTickets] = useState<KdsTicket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchKds = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    apiFetch<KdsTicket[]>(`/kds?storeId=${storeId}`)
      .then((data) => {
        setTickets(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchKds();
  }, [currentStore, lastEvent]);

  const handleUpdateKdsStatus = async (ticketId: string, status: 'NOVO' | 'EM_PREPARO' | 'PRONTO') => {
    try {
      const updated = await apiFetch<KdsTicket>(`/kds/${ticketId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setTickets(tickets.map((t) => (t.id === ticketId ? updated : t)));
    } catch (e: any) {
      alert(e.message || 'Erro ao atualizar KDS');
    }
  };

  return (
    <div className="space-y-4">
      {/* KDS Header Bar */}
      <div className="bg-amber-950 text-amber-50 p-4 rounded-xl shadow-md flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-600 flex items-center justify-center font-black">
            <Tv className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-amber-100">KDS - Monitor da Cozinha</h2>
            <p className="text-xs text-amber-300">Gestão de filas de produção de pastéis em tempo real</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs font-bold">
          <div className="flex items-center gap-1 text-emerald-400">
            <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
            <span>&lt; 10 min</span>
          </div>
          <div className="flex items-center gap-1 text-amber-400">
            <span className="w-3 h-3 rounded-full bg-amber-500"></span>
            <span>10 - 20 min</span>
          </div>
          <div className="flex items-center gap-1 text-red-400">
            <span className="w-3 h-3 rounded-full bg-red-500"></span>
            <span>&gt; 20 min (Atrasado)</span>
          </div>
        </div>
      </div>

      {/* KDS Active Tickets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {tickets.map((ticket) => {
          const minutesElapsed = Math.floor((Date.now() - new Date(ticket.createdAt).getTime()) / 60000);
          const isLate = minutesElapsed >= 20;
          const isWarning = minutesElapsed >= 10 && minutesElapsed < 20;

          return (
            <div
              key={ticket.id}
              className={`rounded-xl border-2 overflow-hidden shadow-lg flex flex-col justify-between ${
                isLate
                  ? 'bg-red-50 border-red-500'
                  : isWarning
                  ? 'bg-amber-50 border-amber-500'
                  : 'bg-white border-emerald-500'
              }`}
            >
              {/* Ticket Top */}
              <div
                className={`p-3 text-white font-extrabold flex justify-between items-center ${
                  isLate ? 'bg-red-600' : isWarning ? 'bg-amber-600' : 'bg-emerald-600'
                }`}
              >
                <div>
                  <span className="text-base">Pedido #{ticket.orderNumber}</span>
                  <span className="block text-[10px] font-normal opacity-90">{ticket.origin}</span>
                </div>
                <div className="flex items-center gap-1 text-xs font-mono bg-black/30 px-2 py-1 rounded">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{minutesElapsed} min</span>
                </div>
              </div>

              {/* Items List */}
              <div className="p-4 space-y-2.5 flex-1">
                <div className="text-xs font-bold text-neutral-800 pb-2 border-b border-neutral-200">
                  Cliente: {ticket.customerName}
                  {ticket.tableNumber && <span className="block text-amber-800 font-extrabold">Mesa {ticket.tableNumber}</span>}
                </div>

                <div className="space-y-2">
                  {ticket.items.map((item, idx) => (
                    <div key={idx} className="bg-white/80 p-2 rounded-lg border border-neutral-200 text-xs">
                      <div className="font-extrabold text-neutral-900 text-sm">
                        {item.quantity}x {item.productName}
                      </div>
                      {item.selectedOptions.length > 0 && (
                        <div className="text-[10px] font-bold text-amber-800 mt-0.5">
                          + {item.selectedOptions.map((o) => o.optionName).join(', ')}
                        </div>
                      )}
                      {item.notes && <div className="text-[10px] text-red-600 font-bold italic mt-0.5">Obs: {item.notes}</div>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Touch Control Action */}
              <div className="p-3 bg-neutral-100 border-t border-neutral-200">
                {ticket.status === 'NOVO' && (
                  <button
                    onClick={() => handleUpdateKdsStatus(ticket.id, 'EM_PREPARO')}
                    className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white font-black rounded-xl shadow-md text-xs flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    <span>INICIAR PREPARO</span>
                  </button>
                )}

                {ticket.status === 'EM_PREPARO' && (
                  <button
                    onClick={() => handleUpdateKdsStatus(ticket.id, 'PRONTO')}
                    className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-md text-xs flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>MARCAR COMO PRONTO</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
