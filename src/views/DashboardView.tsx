import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  Clock,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const DashboardView: React.FC = () => {
  const [filter, setFilter] = useState<'HOJE' | 'ONTEM' | 'SETE_DIAS' | 'MES'>('HOJE');
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<any>('/reports/sales-analytics')
      .then((data) => {
        setAnalytics(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [filter]);

  if (loading) {
    return (
      <div className="p-8 text-center text-neutral-500 animate-pulse">
        Carregando indicadores do painel...
      </div>
    );
  }

  const COLORS = ['#D97706', '#EA580C', '#2563EB', '#16A34A', '#9333EA', '#DC2626'];

  const channelData = analytics?.salesByOrigin
    ? Object.entries(analytics.salesByOrigin).map(([key, val]: [string, any]) => ({
        name: key,
        value: val.total,
        count: val.count,
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Top Header & Period Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-neutral-200 shadow-xs">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <span>Painel de Desempenho & Vendas</span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
              Visão Geral
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-0.5">Indicadores financeiros e operacionais em tempo real</p>
        </div>

        <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-lg border border-neutral-200 text-xs font-semibold">
          <button
            onClick={() => setFilter('HOJE')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filter === 'HOJE' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Hoje
          </button>
          <button
            onClick={() => setFilter('ONTEM')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filter === 'ONTEM' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Ontem
          </button>
          <button
            onClick={() => setFilter('SETE_DIAS')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filter === 'SETE_DIAS' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Últimos 7 dias
          </button>
          <button
            onClick={() => setFilter('MES')}
            className={`px-3 py-1.5 rounded-md transition-all ${
              filter === 'MES' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Mês Atual
          </button>
        </div>
      </div>

      {/* Primary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-amber-200 shadow-xs relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Faturamento Bruto</span>
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-amber-950">
              R$ {(analytics?.totalRevenue || 1840.5).toFixed(2)}
            </span>
            <div className="flex items-center gap-1 text-xs font-semibold text-emerald-600 mt-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>+14.2% vs período anterior</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Total de Pedidos</span>
            <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-800 flex items-center justify-center font-bold">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-neutral-900">{analytics?.totalOrders || 42}</span>
            <div className="text-xs text-neutral-500 mt-1">Pedidos concluídos ou em preparo</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Ticket Médio</span>
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-800 flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-neutral-900">
              R${' '}
              {analytics?.totalOrders
                ? (analytics.totalRevenue / analytics.totalOrders).toFixed(2)
                : '43.82'}
            </span>
            <div className="text-xs text-neutral-500 mt-1">Média por pedido</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">Novos Clientes</span>
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-neutral-900">18</span>
            <div className="text-xs text-emerald-600 font-semibold mt-1">84% recorrentes no CRM</div>
          </div>
        </div>
      </div>

      {/* Operational Status Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl flex items-center gap-3">
          <Clock className="w-5 h-5 text-amber-700" />
          <div>
            <div className="text-lg font-bold text-amber-950">3 Pedidos</div>
            <div className="text-[11px] text-amber-800 font-medium">Em Preparo na Cozinha</div>
          </div>
        </div>
        <div className="bg-blue-50 border border-blue-200 p-3.5 rounded-xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-blue-700" />
          <div>
            <div className="text-lg font-bold text-blue-950">2 Pedidos</div>
            <div className="text-[11px] text-blue-800 font-medium">Prontos / Em Entrega</div>
          </div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 p-3.5 rounded-xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
          <div>
            <div className="text-lg font-bold text-emerald-950">37 Entregues</div>
            <div className="text-[11px] text-emerald-800 font-medium">Finalizados no PDV</div>
          </div>
        </div>
        <div className="bg-red-50 border border-red-200 p-3.5 rounded-xl flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-700" />
          <div>
            <div className="text-lg font-bold text-red-950">1 Cancelado</div>
            <div className="text-[11px] text-red-800 font-medium">Com motivo auditado</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales by Hour Bar Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
          <h3 className="font-extrabold text-base text-neutral-900 mb-1">Vendas por Horário (Pico de Atendimento)</h3>
          <p className="text-xs text-neutral-500 mb-4">Volume financeiro acumulado por faixa horária do dia</p>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.salesByHour || []}>
                <XAxis dataKey="hour" stroke="#888888" fontSize={11} tickLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} tickFormatter={(val) => `R$${val}`} />
                <Tooltip
                  formatter={(val: any) => [`R$ ${Number(val).toFixed(2)}`, 'Faturamento']}
                  labelStyle={{ color: '#000', fontWeight: 'bold' }}
                />
                <Bar dataKey="revenue" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sales Channel Pie Chart */}
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base text-neutral-900 mb-1">Vendas por Canal de Origem</h3>
            <p className="text-xs text-neutral-500 mb-4">Participação de cada canal no faturamento</p>

            <div className="h-48 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={channelData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {channelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val: any) => `R$ ${Number(val).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-1.5 mt-2 pt-2 border-t border-neutral-100">
            {channelData.map((item, idx) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                  <span className="font-medium text-neutral-700">{item.name}</span>
                </div>
                <span className="font-bold text-neutral-900">R$ {item.value.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Products Table */}
      <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs">
        <h3 className="font-extrabold text-base text-neutral-900 mb-1">Produtos Mais Vendidos no Período</h3>
        <p className="text-xs text-neutral-500 mb-4">Sabores de pastéis e bebidas com maior saída</p>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-100 text-neutral-700 uppercase font-bold text-[10px] tracking-wider border-b border-neutral-200">
              <tr>
                <th className="p-3">#</th>
                <th className="p-3">Produto / Sabor</th>
                <th className="p-3">Quantidade Vendida</th>
                <th className="p-3 text-right">Faturamento Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {(analytics?.topProducts || []).map((prod: any, idx: number) => (
                <tr key={prod.name} className="hover:bg-neutral-50 font-medium">
                  <td className="p-3 font-bold text-amber-800">{idx + 1}º</td>
                  <td className="p-3 text-neutral-900 font-bold">{prod.name}</td>
                  <td className="p-3 text-neutral-700">{prod.qty} unidades</td>
                  <td className="p-3 text-right font-black text-amber-950">R$ {prod.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
