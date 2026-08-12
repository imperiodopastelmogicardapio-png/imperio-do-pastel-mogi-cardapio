import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DeliveryDriver, DeliveryZone } from '../types';
import { Truck, Bike, MapPin, Plus, DollarSign, UserCheck } from 'lucide-react';

export const DeliveryView: React.FC = () => {
  const { currentStore } = useAuth();
  const [drivers, setDrivers] = useState<DeliveryDriver[]>([]);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDelivery = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    Promise.all([
      apiFetch<DeliveryDriver[]>(`/delivery/drivers?storeId=${storeId}`),
      apiFetch<DeliveryZone[]>(`/delivery/zones?storeId=${storeId}`),
    ]).then(([d, z]) => {
      setDrivers(d);
      setZones(z);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchDelivery();
  }, [currentStore]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex justify-between items-center">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <Truck className="w-5 h-5 text-amber-600" />
            <span>Gestão de Delivery & Entregadores</span>
          </h2>
          <p className="text-xs text-neutral-500">Zonas por bairro, taxas personalizadas e frota própria</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Entregadores */}
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-200">
            <h3 className="font-extrabold text-base text-neutral-900 flex items-center gap-2">
              <Bike className="w-5 h-5 text-amber-600" />
              <span>Frota de Entregadores</span>
            </h3>
            <button
              onClick={() => {
                const name = prompt('Nome do entregador:');
                const phone = prompt('Celular do entregador:');
                if (name && phone) {
                  apiFetch('/delivery/drivers', {
                    method: 'POST',
                    body: JSON.stringify({ name, phone, vehicleType: 'MOTO', storeId: currentStore?.id }),
                  }).then(fetchDelivery);
                }
              }}
              className="px-3 py-1.5 bg-amber-600 text-white font-bold text-xs rounded-lg flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Entregador</span>
            </button>
          </div>

          <div className="space-y-2">
            {drivers.map((driver) => (
              <div key={driver.id} className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 flex justify-between items-center text-xs">
                <div>
                  <span className="font-extrabold text-neutral-900 block">{driver.name}</span>
                  <span className="text-neutral-500 font-mono">{driver.phone} • {driver.vehicleType}</span>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-full text-[10px]">
                  {driver.active ? 'Disponível' : 'Em Rota'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Zonas de Entrega */}
        <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-neutral-200">
            <h3 className="font-extrabold text-base text-neutral-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-600" />
              <span>Zonas e Taxas de Bairro</span>
            </h3>
            <button
              onClick={() => {
                const name = prompt('Nome do Bairro/Região:');
                const fee = prompt('Taxa de Entrega R$:');
                if (name && fee) {
                  apiFetch('/delivery/zones', {
                    method: 'POST',
                    body: JSON.stringify({ name, fee: Number(fee), storeId: currentStore?.id }),
                  }).then(fetchDelivery);
                }
              }}
              className="px-3 py-1.5 bg-amber-600 text-white font-bold text-xs rounded-lg flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Nova Zona</span>
            </button>
          </div>

          <div className="space-y-2">
            {zones.map((zone) => (
              <div key={zone.id} className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 flex justify-between items-center text-xs">
                <span className="font-bold text-neutral-900">{zone.name}</span>
                <span className="font-black text-amber-950">R$ {zone.fee.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
