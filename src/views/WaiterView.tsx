import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Product, Table } from '../types';
import { UtensilsCrossed, Send, Plus, Trash2, Check, ShoppingBag, Clock } from 'lucide-react';

export const WaiterView: React.FC = () => {
  const { currentStore, user } = useAuth();
  const [tables, setTables] = useState<Table[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const storeId = currentStore?.id || 'store-matriz-01';
    Promise.all([
      apiFetch<Table[]>(`/tables?storeId=${storeId}`),
      apiFetch<Product[]>(`/products?storeId=${storeId}`),
    ]).then(([tbls, prods]) => {
      setTables(tbls);
      setProducts(prods);
    });
  }, [currentStore]);

  const handleAddItemToWaiterCart = (prod: Product) => {
    setCartItems([
      ...cartItems,
      {
        productId: prod.id,
        productName: prod.name,
        unitPrice: prod.price,
        quantity: 1,
        subtotal: prod.price,
        selectedOptions: [],
      },
    ]);
  };

  const handleSendToKitchenKds = async () => {
    if (!selectedTable || cartItems.length === 0) return;

    try {
      await apiFetch('/orders', {
        method: 'POST',
        body: JSON.stringify({
          storeId: currentStore?.id || 'store-matriz-01',
          type: 'DINE_IN',
          origin: 'Mesa',
          customerName: selectedTable.customerName || `Cliente Mesa ${selectedTable.number}`,
          tableNumber: selectedTable.number.toString(),
          items: cartItems,
          subtotal: cartItems.reduce((s, i) => s + i.subtotal, 0),
          discount: 0,
          deliveryFee: 0,
          total: cartItems.reduce((s, i) => s + i.subtotal, 0),
          payments: [],
          notes,
          waiterName: user?.name || 'Garçom Movel',
        }),
      });

      alert(`Pedido enviado com sucesso para a cozinha (KDS) - Mesa ${selectedTable.number}!`);
      setCartItems([]);
      setSelectedTable(null);
    } catch (e: any) {
      alert(e.message || 'Erro ao enviar pedido.');
    }
  };

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="bg-amber-900 text-amber-50 p-4 rounded-xl shadow-md">
        <h2 className="font-extrabold text-base flex items-center gap-2">
          <UtensilsCrossed className="w-5 h-5 text-amber-300" />
          <span>Atendimento de Garçom</span>
        </h2>
        <p className="text-xs text-amber-200 mt-0.5">Garçom: {user?.name || 'Atendente'}</p>
      </div>

      {!selectedTable ? (
        /* Step 1: Select Table */
        <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-3">
          <h3 className="font-bold text-sm text-neutral-900">Selecione a Mesa para Lançar:</h3>
          <div className="grid grid-cols-3 gap-2">
            {tables.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTable(t)}
                className={`p-3 rounded-xl border text-center font-bold text-xs transition-all ${
                  t.status === 'OCUPADA'
                    ? 'bg-amber-100 border-amber-300 text-amber-950'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}
              >
                <div>Mesa {t.number}</div>
                <div className="text-[9px] font-medium mt-1">{t.status}</div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* Step 2: Add Items to Order */
        <div className="bg-white p-4 rounded-xl border border-neutral-200 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-200">
            <div>
              <span className="font-extrabold text-amber-950 text-base">Mesa {selectedTable.number}</span>
              <span className="text-xs text-neutral-500 block">{selectedTable.customerName || 'Sem nome'}</span>
            </div>
            <button
              onClick={() => setSelectedTable(null)}
              className="px-2.5 py-1 bg-neutral-100 rounded text-xs font-bold text-neutral-600"
            >
              Trocar Mesa
            </button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            <span className="text-xs font-bold text-neutral-700">Selecione os Pastéis e Bebidas:</span>
            {products.map((p) => (
              <button
                key={p.id}
                onClick={() => handleAddItemToWaiterCart(p)}
                className="w-full text-left p-2.5 bg-neutral-50 hover:bg-amber-50 rounded-lg border border-neutral-200 flex justify-between items-center text-xs"
              >
                <span className="font-bold text-neutral-900">{p.name}</span>
                <span className="font-black text-amber-900">R$ {p.price.toFixed(2)}</span>
              </button>
            ))}
          </div>

          {/* Cart Items */}
          {cartItems.length > 0 && (
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-2 text-xs">
              <span className="font-bold text-amber-950 block">Itens para Enviar:</span>
              {cartItems.map((ci, idx) => (
                <div key={idx} className="flex justify-between items-center font-semibold">
                  <span>
                    {ci.quantity}x {ci.productName}
                  </span>
                  <span>R$ {ci.subtotal.toFixed(2)}</span>
                </div>
              ))}

              <button
                onClick={handleSendToKitchenKds}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-lg shadow-sm flex items-center justify-center gap-2 mt-2"
              >
                <Send className="w-4 h-4" />
                <span>Enviar p/ KDS Cozinha</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
