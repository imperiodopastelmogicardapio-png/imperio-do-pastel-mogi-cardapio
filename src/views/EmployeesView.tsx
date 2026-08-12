import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Employee } from '../types';
import { UserCheck, Shield, Plus, Lock, Key } from 'lucide-react';

export const EmployeesView: React.FC = () => {
  const { currentStore } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    apiFetch<Employee[]>(`/employees?storeId=${storeId}`).then((data) => {
      setEmployees(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchEmployees();
  }, [currentStore]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-amber-600" />
            <span>Equipe, Permissões & PINs de Acesso</span>
          </h2>
          <p className="text-xs text-neutral-500">Gestão de caixa, chapeiros, entregadores e níveis de permissão</p>
        </div>

        <button
          onClick={() => {
            const name = prompt('Nome do colaborador:');
            const role = prompt('Função (ADMIN, OPERADOR_CAIXA, FRITADOR_COZINHA, ENTREGADOR):');
            const pin = prompt('PIN Numérico de 4 dígitos (Ex: 1234):');
            if (name && role && pin) {
              apiFetch('/employees', {
                method: 'POST',
                body: JSON.stringify({
                  storeId: currentStore?.id,
                  name,
                  role: role.toUpperCase(),
                  pinCode: pin,
                  active: true,
                }),
              }).then(fetchEmployees);
            }
          }}
          className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Cadastrar Colaborador</span>
        </button>
      </div>

      <div className="bg-white rounded-xl border border-neutral-200 shadow-xs p-5">
        <h3 className="font-extrabold text-base text-neutral-900 mb-4">Equipe Cadastrada</h3>
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-100 text-neutral-700 font-bold uppercase text-[10px] border-b border-neutral-200">
            <tr>
              <th className="p-3">Nome do Funcionário</th>
              <th className="p-3">Cargo / Função</th>
              <th className="p-3">PIN Acesso PDV</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-medium">
            {employees.map((emp) => (
              <tr key={emp.id} className="hover:bg-neutral-50">
                <td className="p-3 font-extrabold text-neutral-900">{emp.name}</td>
                <td className="p-3">
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px]">
                    {emp.role}
                  </span>
                </td>
                <td className="p-3 font-mono font-bold text-neutral-600">**** ({emp.pinCode})</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      emp.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {emp.active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => {
                      const newPin = prompt('Digite o novo PIN de 4 dígitos:');
                      if (newPin) {
                        apiFetch(`/employees/${emp.id}`, {
                          method: 'PUT',
                          body: JSON.stringify({ pinCode: newPin }),
                        }).then(fetchEmployees);
                      }
                    }}
                    className="px-3 py-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-bold text-xs rounded-lg transition-colors border border-neutral-200"
                  >
                    Alterar PIN
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
