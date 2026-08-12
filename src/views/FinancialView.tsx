import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { FinancialEntry } from '../types';
import { DollarSign, Plus, TrendingDown, TrendingUp, Percent, FileText } from 'lucide-react';

export const FinancialView: React.FC = () => {
  const { currentStore } = useAuth();
  const [entries, setEntries] = useState<FinancialEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchFinancial = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    apiFetch<FinancialEntry[]>(`/financial/entries?storeId=${storeId}`).then((data) => {
      setEntries(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchFinancial();
  }, [currentStore]);

  const totalIncomes = entries.filter((e) => e.type === 'RECEITA').reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = entries.filter((e) => e.type === 'DESPESA').reduce((sum, e) => sum + e.amount, 0);
  const netBalance = totalIncomes - totalExpenses;

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-amber-600" />
            <span>DRE & Controle Financeiro</span>
          </h2>
          <p className="text-xs text-neutral-500">DRE gerencial, controle de despesas e taxas de cartões/PIX</p>
        </div>

        <button
          onClick={() => {
            const desc = prompt('Descrição da despesa/receita:');
            const amt = prompt('Valor R$:');
            const cat = prompt('Categoria (Ex: Aluguel, Fornecedores, Salários):');
            if (desc && amt) {
              apiFetch('/financial/entries', {
                method: 'POST',
                body: JSON.stringify({
                  storeId: currentStore?.id,
                  type: 'DESPESA',
                  description: desc,
                  category: cat || 'Geral',
                  amount: Number(amt),
                  dueDate: new Date().toISOString(),
                  status: 'PAGO',
                }),
              }).then(fetchFinancial);
            }
          }}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Lançar Despesa</span>
        </button>
      </div>

      {/* DRE Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <span className="text-xs font-bold text-neutral-500 uppercase">Receita Bruta Total</span>
          <div className="text-2xl font-black text-emerald-600 mt-2">R$ {totalIncomes.toFixed(2)}</div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <span className="text-xs font-bold text-neutral-500 uppercase">Despesas & Custos</span>
          <div className="text-2xl font-black text-red-600 mt-2">R$ {totalExpenses.toFixed(2)}</div>
        </div>

        <div className="bg-amber-950 p-5 rounded-xl text-amber-50 shadow-md">
          <span className="text-xs font-bold text-amber-300 uppercase">Lucro Líquido Operacional</span>
          <div className="text-2xl font-black text-amber-100 mt-2">R$ {netBalance.toFixed(2)}</div>
        </div>
      </div>

      {/* Financial Entries Table */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-xs p-5">
        <h3 className="font-extrabold text-base text-neutral-900 mb-4">Lançamentos Financeiros</h3>
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-100 text-neutral-700 font-bold uppercase text-[10px] border-b border-neutral-200">
            <tr>
              <th className="p-3">Data</th>
              <th className="p-3">Tipo</th>
              <th className="p-3">Descrição</th>
              <th className="p-3">Categoria</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Valor R$</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-medium">
            {entries.map((e) => (
              <tr key={e.id} className="hover:bg-neutral-50">
                <td className="p-3 text-neutral-500">{new Date(e.dueDate).toLocaleDateString('pt-BR')}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      e.type === 'RECEITA' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {e.type}
                  </span>
                </td>
                <td className="p-3 font-bold text-neutral-900">{e.description}</td>
                <td className="p-3 text-neutral-600">{e.category}</td>
                <td className="p-3 font-bold text-emerald-600">{e.status}</td>
                <td
                  className={`p-3 text-right font-black ${
                    e.type === 'RECEITA' ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {e.type === 'RECEITA' ? '+' : '-'} R$ {e.amount.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
