import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { InventoryItem } from '../types';
import { Layers, Plus, RefreshCw, AlertTriangle, Scale, ShoppingCart } from 'lucide-react';

export const InventoryView: React.FC = () => {
  const { currentStore } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchInventory = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    apiFetch<InventoryItem[]>(`/inventory?storeId=${storeId}`).then((data) => {
      setItems(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchInventory();
  }, [currentStore]);

  const handleAdjustStock = async (item: InventoryItem) => {
    const newQtyStr = prompt(`Digite a nova quantidade em estoque para ${item.name} (${item.unit}):`, String(item.currentStock));
    if (newQtyStr !== null) {
      const newQty = Number(newQtyStr);
      if (!isNaN(newQty)) {
        await apiFetch(`/inventory/${item.id}`, {
          method: 'PUT',
          body: JSON.stringify({ currentStock: newQty }),
        });
        fetchInventory();
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <Layers className="w-5 h-5 text-amber-600" />
            <span>Estoque & Ficha Técnica Automática</span>
          </h2>
          <p className="text-xs text-neutral-500">
            Controle de recheios (queijo, carne, catupiry), óleo, massa e embalagens com baixa automática na venda
          </p>
        </div>

        <button
          onClick={() => {
            const name = prompt('Nome do ingrediente/insumo (Ex: Queijo Mussarela Shredded):');
            const qty = prompt('Quantidade inicial:');
            const unit = prompt('Unidade (Kg, L, Unid):');
            const minQty = prompt('Estoque mínimo para alerta:');
            if (name && qty) {
              apiFetch('/inventory', {
                method: 'POST',
                body: JSON.stringify({
                  storeId: currentStore?.id,
                  name: name,
                  currentStock: Number(qty),
                  unit: unit || 'Kg',
                  minStock: Number(minQty) || 5,
                  unitCost: 25.0,
                  category: 'Insumos',
                }),
              }).then(fetchInventory);
            }
          }}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Insumo</span>
        </button>
      </div>

      {/* Low Stock Alerts */}
      {items.some((i) => i.currentStock <= i.minStock) && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex items-center gap-3 text-amber-900 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <div>
            <span className="font-extrabold block">Atenção ao Estoque Crítico!</span>
            <span>Alguns insumos essenciais atingiram o nível mínimo configurado. Providencie a compra.</span>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-xs p-5">
        <h3 className="font-extrabold text-base text-neutral-900 mb-4">Insumos em Estoque</h3>
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-100 text-neutral-700 font-bold uppercase text-[10px] border-b border-neutral-200">
            <tr>
              <th className="p-3">Insumo / Ingrediente</th>
              <th className="p-3">Qtd Atual</th>
              <th className="p-3">Qtd Mínima Alerta</th>
              <th className="p-3">Custo Unitário</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-medium">
            {items.map((item) => {
              const isLow = item.currentStock <= item.minStock;

              return (
                <tr key={item.id} className="hover:bg-neutral-50">
                  <td className="p-3 font-extrabold text-neutral-900">{item.name}</td>
                  <td className="p-3 font-bold text-amber-950">
                    {item.currentStock} {item.unit}
                  </td>
                  <td className="p-3 text-neutral-500">
                    {item.minStock} {item.unit}
                  </td>
                  <td className="p-3 text-neutral-700">R$ {(item.unitCost || 0).toFixed(2)} / {item.unit}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isLow ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {isLow ? 'Estoque Baixo' : 'Normal'}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleAdjustStock(item)}
                      className="px-3 py-1 bg-neutral-100 hover:bg-amber-100 hover:text-amber-900 font-bold text-xs rounded-lg transition-colors border border-neutral-200"
                    >
                      Ajustar Qtd
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
