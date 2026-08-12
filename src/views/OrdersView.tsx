import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useRealtime } from '../context/RealtimeContext';
import { Order, OrderStatus, OrderOrigin } from '../types';
import {
  Search,
  Filter,
  Printer,
  XCircle,
  Eye,
  Clock,
  User,
  Phone,
  MapPin,
  CheckCircle2,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { ReceiptModal } from '../components/common/ReceiptModal';

export const OrdersView: React.FC = () => {
  const { currentStore } = useAuth();
  const { lastEvent } = useRealtime();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'KANBAN' | 'LIST'>('KANBAN');

  // Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [originFilter, setOriginFilter] = useState<string>('ALL');

  // Selected Order Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [printOrderId, setPrintOrderId] = useState<string | null>(null);

  // Cancel reason modal
  const [cancelingOrder, setCancelingOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('');

  const fetchOrders = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    apiFetch<Order[]>(`/orders?storeId=${storeId}`)
      .then((data) => {
        setOrders(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, [currentStore, lastEvent]);

  const handleUpdateStatus = async (orderId: string, newStatus: OrderStatus) => {
    try {
      const updated = await apiFetch<Order>(`/orders/${orderId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });

      setOrders(orders.map((o) => (o.id === orderId ? updated : o)));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(updated);
      }
    } catch (e: any) {
      alert(e.message || 'Erro ao alterar status.');
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelingOrder) return;
    try {
      const updated = await apiFetch<Order>(`/orders/${cancelingOrder.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'Cancelado', cancellationReason: cancelReason }),
      });

      setOrders(orders.map((o) => (o.id === cancelingOrder.id ? updated : o)));
      setCancelingOrder(null);
      setCancelReason('');
    } catch (e: any) {
      alert(e.message || 'Erro ao cancelar.');
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchSearch =
      o.orderNumber.toString().includes(searchQuery) ||
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.customerPhone.includes(searchQuery);

    const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
    const matchOrigin = originFilter === 'ALL' || o.origin === originFilter;

    return matchSearch && matchStatus && matchOrigin;
  });

  const KANBAN_STAGES: { status: OrderStatus; label: string; color: string }[] = [
    { status: 'Aguardando', label: 'Aguardando', color: 'bg-amber-100 border-amber-300 text-amber-900' },
    { status: 'Confirmado', label: 'Confirmado', color: 'bg-blue-100 border-blue-300 text-blue-900' },
    { status: 'Em preparo', label: 'Em Preparo', color: 'bg-orange-100 border-orange-300 text-orange-900' },
    { status: 'Pronto', label: 'Pronto / Balcão', color: 'bg-purple-100 border-purple-300 text-purple-900' },
    { status: 'Em entrega', label: 'Em Entrega', color: 'bg-indigo-100 border-indigo-300 text-indigo-900' },
    { status: 'Entregue', label: 'Entregue', color: 'bg-emerald-100 border-emerald-300 text-emerald-900' },
  ];

  return (
    <div className="space-y-4">
      {/* Search & Filter Controls */}
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
            <input
              type="text"
              placeholder="Buscar por nº pedido, cliente ou telefone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-neutral-300 rounded-lg text-xs"
            />
          </div>

          <select
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value)}
            className="px-3 py-2 border border-neutral-300 rounded-lg text-xs font-semibold"
          >
            <option value="ALL">Todas as Origens</option>
            <option value="PDV">PDV Balcão</option>
            <option value="Cardápio Digital">Cardápio Digital</option>
            <option value="Mesa">Mesa</option>
            <option value="Delivery">Delivery</option>
            <option value="iFood">iFood</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <div className="bg-neutral-100 p-1 rounded-lg border border-neutral-200 text-xs font-bold flex">
            <button
              onClick={() => setViewMode('KANBAN')}
              className={`px-3 py-1.5 rounded-md ${viewMode === 'KANBAN' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600'}`}
            >
              Visão Kanban
            </button>
            <button
              onClick={() => setViewMode('LIST')}
              className={`px-3 py-1.5 rounded-md ${viewMode === 'LIST' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600'}`}
            >
              Lista Tabela
            </button>
          </div>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'KANBAN' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-3 overflow-x-auto pb-4 custom-scrollbar">
          {KANBAN_STAGES.map((stage) => {
            const stageOrders = filteredOrders.filter((o) => o.status === stage.status);

            return (
              <div key={stage.status} className="bg-neutral-100/80 p-2.5 rounded-xl border border-neutral-200 flex flex-col min-w-[220px]">
                <div className={`p-2 rounded-lg border font-extrabold text-xs flex justify-between items-center mb-2.5 ${stage.color}`}>
                  <span>{stage.label}</span>
                  <span className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center text-[10px]">
                    {stageOrders.length}
                  </span>
                </div>

                <div className="space-y-2 flex-1 overflow-y-auto max-h-[70vh] custom-scrollbar">
                  {stageOrders.map((order) => (
                    <div
                      key={order.id}
                      className="bg-white p-3 rounded-lg border border-neutral-200 shadow-xs hover:shadow-md transition-all space-y-2 text-xs"
                    >
                      <div className="flex justify-between items-start">
                        <span className="font-black text-amber-950 text-sm">#{order.orderNumber}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                          {order.origin}
                        </span>
                      </div>

                      <div>
                        <div className="font-bold text-neutral-900">{order.customerName}</div>
                        <div className="text-[11px] text-neutral-500 font-mono">{order.customerPhone}</div>
                        {order.tableNumber && <div className="text-[10px] font-bold text-amber-800">Mesa: {order.tableNumber}</div>}
                      </div>

                      <div className="text-[11px] text-neutral-600 font-medium line-clamp-2 bg-neutral-50 p-1.5 rounded border border-neutral-100">
                        {order.items.map((i) => `${i.quantity}x ${i.productName}`).join(', ')}
                      </div>

                      <div className="flex justify-between items-center pt-1 border-t border-neutral-100">
                        <span className="font-black text-neutral-900">R$ {order.total.toFixed(2)}</span>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => setPrintOrderId(order.id)}
                            className="p-1 hover:bg-neutral-100 text-neutral-600 rounded"
                            title="Imprimir Cupom"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setSelectedOrder(order)}
                            className="p-1 hover:bg-amber-100 text-amber-800 rounded"
                            title="Ver Detalhes"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Quick Status Action Buttons */}
                      {stage.status === 'Aguardando' && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'Confirmado')}
                          className="w-full py-1 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] rounded transition-colors"
                        >
                          Confirmar Pedido
                        </button>
                      )}
                      {stage.status === 'Confirmado' && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'Em preparo')}
                          className="w-full py-1 bg-orange-600 hover:bg-orange-700 text-white font-bold text-[10px] rounded transition-colors"
                        >
                          Enviar para Cozinha
                        </button>
                      )}
                      {stage.status === 'Em preparo' && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, 'Pronto')}
                          className="w-full py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-[10px] rounded transition-colors"
                        >
                          Marcar como Pronto
                        </button>
                      )}
                      {stage.status === 'Pronto' && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, order.type === 'DELIVERY' ? 'Em entrega' : 'Entregue')}
                          className="w-full py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded transition-colors"
                        >
                          {order.type === 'DELIVERY' ? 'Saiu p/ Entrega' : 'Finalizar Entrega'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 text-neutral-700 font-bold uppercase text-[10px] border-b border-neutral-200">
              <tr>
                <th className="p-3"># Pedido</th>
                <th className="p-3">Data/Hora</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Origem</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 font-medium">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-neutral-50">
                  <td className="p-3 font-black text-amber-950">#{o.orderNumber}</td>
                  <td className="p-3 text-neutral-500">{new Date(o.createdAt).toLocaleTimeString('pt-BR')}</td>
                  <td className="p-3 text-neutral-900 font-bold">{o.customerName}</td>
                  <td className="p-3">{o.origin}</td>
                  <td className="p-3">{o.type}</td>
                  <td className="p-3 font-black text-neutral-900">R$ {o.total.toFixed(2)}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                      {o.status}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button onClick={() => setPrintOrderId(o.id)} className="p-1 hover:bg-neutral-200 rounded">
                      <Printer className="w-4 h-4 text-neutral-700" />
                    </button>
                    <button onClick={() => setSelectedOrder(o)} className="p-1 hover:bg-amber-100 rounded">
                      <Eye className="w-4 h-4 text-amber-800" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-5 border border-neutral-200 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-200">
              <div>
                <h3 className="font-extrabold text-lg text-amber-950">Detalhes do Pedido #{selectedOrder.orderNumber}</h3>
                <span className="text-xs text-neutral-500">{new Date(selectedOrder.createdAt).toLocaleString('pt-BR')}</span>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1 hover:bg-neutral-100 rounded-lg">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 space-y-1">
                <div className="font-bold text-neutral-900">Cliente: {selectedOrder.customerName}</div>
                <div>Telefone: {selectedOrder.customerPhone}</div>
                {selectedOrder.deliveryAddress && (
                  <div>
                    Endereço: {selectedOrder.deliveryAddress.street}, {selectedOrder.deliveryAddress.number} -{' '}
                    {selectedOrder.deliveryAddress.neighborhood}
                  </div>
                )}
                {selectedOrder.tableNumber && <div>Mesa: {selectedOrder.tableNumber}</div>}
              </div>

              <div className="space-y-1">
                <div className="font-bold text-neutral-700">Itens do Pedido:</div>
                <div className="divide-y divide-neutral-100 max-h-40 overflow-y-auto">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="py-1.5 flex justify-between">
                      <div>
                        <div className="font-bold text-neutral-900">
                          {item.quantity}x {item.productName}
                        </div>
                        {item.selectedOptions.length > 0 && (
                          <div className="text-[10px] text-amber-800">
                            {item.selectedOptions.map((o) => o.optionName).join(', ')}
                          </div>
                        )}
                      </div>
                      <div className="font-bold">R$ {item.subtotal.toFixed(2)}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 flex justify-between font-bold text-amber-950">
                <span>Total do Pedido:</span>
                <span>R$ {selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200 flex justify-between gap-2">
              <button
                onClick={() => setCancelingOrder(selectedOrder)}
                className="px-3 py-2 bg-red-100 text-red-700 font-bold rounded-lg hover:bg-red-200 text-xs"
              >
                Cancelar Pedido
              </button>
              <button
                onClick={() => {
                  setPrintOrderId(selectedOrder.id);
                  setSelectedOrder(null);
                }}
                className="px-4 py-2 bg-amber-600 text-white font-bold rounded-lg hover:bg-amber-700 text-xs"
              >
                Imprimir Cupom
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Reason Modal */}
      {cancelingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-5 border border-neutral-200 space-y-4">
            <h3 className="font-bold text-lg text-red-700">Confirmar Cancelamento do Pedido #{cancelingOrder.orderNumber}</h3>
            <p className="text-xs text-neutral-600">Por favor, informe o motivo do cancelamento para fins de auditoria:</p>
            <textarea
              rows={3}
              placeholder="Ex: Cliente desistiu, item esgotado no estoque..."
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full p-2.5 border border-neutral-300 rounded-lg text-xs"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setCancelingOrder(null)} className="px-4 py-2 text-xs font-bold text-neutral-600">
                Voltar
              </button>
              <button onClick={handleConfirmCancel} className="px-4 py-2 bg-red-600 text-white font-bold text-xs rounded-lg">
                Confirmar Cancelamento
              </button>
            </div>
          </div>
        </div>
      )}

      <ReceiptModal orderId={printOrderId} onClose={() => setPrintOrderId(null)} />
    </div>
  );
};
