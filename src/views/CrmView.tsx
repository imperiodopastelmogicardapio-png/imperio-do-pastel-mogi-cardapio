import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Customer, Coupon } from '../types';
import { Users, Heart, Megaphone, Plus, Gift, Award, Star } from 'lucide-react';

export const CrmView: React.FC = () => {
  const { currentStore } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCrm = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    Promise.all([
      apiFetch<Customer[]>(`/customers?storeId=${storeId}`),
      apiFetch<Coupon[]>(`/customers/coupons?storeId=${storeId}`),
    ]).then(([custs, coups]) => {
      setCustomers(custs);
      setCoupons(coups);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchCrm();
  }, [currentStore]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <Users className="w-5 h-5 text-amber-600" />
            <span>CRM, Programa de Fidelidade & Cupons</span>
          </h2>
          <p className="text-xs text-neutral-500">Histórico de compras, saldo de cashback e cupons de desconto</p>
        </div>

        <button
          onClick={() => {
            const code = prompt('Código do cupom (Ex: PASTEL10):');
            const discount = prompt('Valor de desconto R$:');
            if (code && discount) {
              apiFetch('/customers/coupons', {
                method: 'POST',
                body: JSON.stringify({
                  code: code.toUpperCase(),
                  type: 'FIXED',
                  value: Number(discount),
                  storeId: currentStore?.id,
                }),
              }).then(fetchCrm);
            }
          }}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Criar Cupom</span>
        </button>
      </div>

      {/* Cupons Ativos */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {coupons.map((c) => (
          <div key={c.id} className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="font-black text-amber-950 text-sm">{c.code}</span>
              <span className="px-2 py-0.5 rounded bg-amber-200 text-amber-900 font-bold text-[10px]">Ativo</span>
            </div>
            <div className="font-extrabold text-amber-900 text-base">R$ {c.value.toFixed(2)} de desconto</div>
            <div className="text-[10px] text-neutral-500">Usado {c.usageCount} vezes</div>
          </div>
        ))}
      </div>

      {/* Tabela de Clientes & Cashback */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-xs p-5">
        <h3 className="font-extrabold text-base text-neutral-900 mb-4">Base de Clientes & Cashback Accumulado</h3>
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-100 text-neutral-700 font-bold uppercase text-[10px] border-b border-neutral-200">
            <tr>
              <th className="p-3">Nome do Cliente</th>
              <th className="p-3">Celular WhatsApp</th>
              <th className="p-3">Total de Pedidos</th>
              <th className="p-3">Total Gasto R$</th>
              <th className="p-3 text-right">Saldo Cashback R$</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-medium">
            {customers.map((cust) => (
              <tr key={cust.id} className="hover:bg-neutral-50">
                <td className="p-3 font-extrabold text-neutral-900">{cust.name}</td>
                <td className="p-3 font-mono text-neutral-600">{cust.phone}</td>
                <td className="p-3 text-neutral-700">{cust.totalOrders} pedidos</td>
                <td className="p-3 font-black text-neutral-900">R$ {cust.totalSpent.toFixed(2)}</td>
                <td className="p-3 text-right font-black text-emerald-700">R$ {cust.cashbackBalance.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
