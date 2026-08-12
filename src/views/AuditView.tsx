import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, UserCheck, Clock, FileText } from 'lucide-react';

interface AuditLog {
  id: string;
  timestamp: string;
  employeeName: string;
  action: string;
  details: string;
}

export const AuditView: React.FC = () => {
  const { currentStore } = useAuth();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock or fetch audit logs
    setTimeout(() => {
      setLogs([
        {
          id: 'log-1',
          timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
          employeeName: 'Carlos Silva (Gerente)',
          action: 'Cancelamento de Item no PDV',
          details: 'Item #PST-102 (Pastel Especial) removido da mesa 04. Motivo: Erro de digitação do cliente.',
        },
        {
          id: 'log-2',
          timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
          employeeName: 'Ana Oliveira (Caixa)',
          action: 'Abertura de Caixa',
          details: 'Abertura de caixa com fundo inicial de R$ 200,00 em cédulas.',
        },
        {
          id: 'log-3',
          timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
          employeeName: 'Carlos Silva (Gerente)',
          action: 'Lançamento de Despesa',
          details: 'Lançou despesa no DRE R$ 350,00 referente a compra emergencial de hortifruti.',
        },
      ]);
      setLoading(false);
    }, 300);
  }, [currentStore]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-600" />
            <span>Trilha de Auditoria & Segurança de Operações</span>
          </h2>
          <p className="text-xs text-neutral-500">Histórico detalhado de ações sensíveis: cancelamentos, sangrias e descontos</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 shadow-xs p-5">
        <h3 className="font-extrabold text-base text-neutral-900 mb-4">Registros do Sistema</h3>
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-100 text-neutral-700 font-bold uppercase text-[10px] border-b border-neutral-200">
            <tr>
              <th className="p-3">Data e Hora</th>
              <th className="p-3">Operador / Responsável</th>
              <th className="p-3">Ação</th>
              <th className="p-3">Detalhamento</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-medium">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-neutral-50">
                <td className="p-3 text-neutral-500 font-mono">
                  {new Date(log.timestamp).toLocaleDateString('pt-BR')} {new Date(log.timestamp).toLocaleTimeString('pt-BR')}
                </td>
                <td className="p-3 font-extrabold text-neutral-900">{log.employeeName}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">
                    {log.action}
                  </span>
                </td>
                <td className="p-3 text-neutral-700">{log.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
