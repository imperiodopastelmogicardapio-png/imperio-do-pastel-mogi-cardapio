import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Product, Category } from '../types';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  X,
  Send,
  QrCode,
  Clock,
  CheckCircle2,
  Phone,
  MapPin,
} from 'lucide-react';

export const DigitalMenuView: React.FC = () => {
  const { currentStore } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart
  const [cart, setCart] = useState<any[]>([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);

  // Customer Checkout Details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryStreet, setDeliveryStreet] = useState('');
  const [deliveryNumber, setDeliveryNumber] = useState('');
  const [deliveryNeighborhood, setDeliveryNeighborhood] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('PIX');

  // Submitted Order Tracker
  const [placedOrder, setPlacedOrder] = useState<any | null>(null);

  useEffect(() => {
    const storeId = currentStore?.id || 'store-matriz-01';
    Promise.all([
      apiFetch<Category[]>(`/products/categories?storeId=${storeId}`),
      apiFetch<Product[]>(`/products?storeId=${storeId}`),
    ]).then(([cats, prods]) => {
      setCategories(cats);
      setProducts(prods);
    });
  }, [currentStore]);

  const addToCart = (prod: Product) => {
    setCart([
      ...cart,
      {
        productId: prod.id,
        productName: prod.name,
        unitPrice: prod.price,
        quantity: 1,
        subtotal: prod.price,
        selectedOptions: [],
      },
    ]);
    setShowCartDrawer(true);
  };

  const subtotal = cart.reduce((s, i) => s + i.subtotal, 0);
  const deliveryFee = 5.0;
  const grandTotal = subtotal + deliveryFee;

  const handleCheckoutOrder = async () => {
    if (!customerName || !customerPhone) {
      alert('Por favor, informe seu nome e celular WhatsApp.');
      return;
    }

    try {
      const newOrder = await apiFetch<any>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          storeId: currentStore?.id || 'store-matriz-01',
          type: 'DELIVERY',
          origin: 'Cardápio Digital',
          customerName,
          customerPhone,
          deliveryAddress: {
            street: deliveryStreet,
            number: deliveryNumber,
            neighborhood: deliveryNeighborhood,
            city: 'São Paulo',
            state: 'SP',
          },
          items: cart,
          subtotal,
          discount: 0,
          deliveryFee,
          total: grandTotal,
          payments: [{ method: paymentMethod, amount: grandTotal }],
        }),
      });

      setPlacedOrder(newOrder);
      setCart([]);
      setShowCartDrawer(false);
    } catch (e: any) {
      alert(e.message || 'Erro ao enviar pedido.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Store Banner */}
      <div className="bg-gradient-to-r from-amber-900 to-amber-950 text-white p-6 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center gap-4 relative z-10">
          <div className="w-20 h-20 rounded-2xl bg-amber-600 border-2 border-amber-300 flex items-center justify-center text-4xl shadow-md">
            🥟
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-2xl font-black text-amber-50 tracking-tight">{currentStore?.name || 'Pastelaria Pro'}</h1>
            <p className="text-xs text-amber-200 mt-1">
              Os pastéis mais crocantes e recheados da cidade • Caldo de cana gelado
            </p>
            <div className="flex items-center justify-center sm:justify-start gap-3 mt-2 text-[11px] text-amber-300">
              <span>⏱ 30-45 min</span>
              <span>•</span>
              <span>Entrega R$ 5,00</span>
              <span>•</span>
              <span className="text-emerald-400 font-bold">● Aberto Agora</span>
            </div>
          </div>
        </div>
      </div>

      {/* Order Tracker Timeline if Order Placed */}
      {placedOrder ? (
        <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <div>
              <h3 className="text-lg font-extrabold text-amber-950">Pedido #{placedOrder.orderNumber} Recebido!</h3>
              <p className="text-xs text-neutral-500">Acompanhe o status do seu pastel em tempo real</p>
            </div>
            <span className="px-3 py-1 bg-amber-100 text-amber-900 font-bold text-xs rounded-full border border-amber-300">
              {placedOrder.status}
            </span>
          </div>

          <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-2 text-xs">
            <div className="font-bold text-amber-950">Resumo do Pedido:</div>
            {placedOrder.items.map((i: any, idx: number) => (
              <div key={idx} className="flex justify-between text-neutral-700">
                <span>
                  {i.quantity}x {i.productName}
                </span>
                <span className="font-bold">R$ {i.subtotal.toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between font-black text-amber-950 pt-2 border-t border-amber-200">
              <span>Total Pago:</span>
              <span>R$ {placedOrder.total.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={() => setPlacedOrder(null)}
            className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl"
          >
            Fazer Novo Pedido
          </button>
        </div>
      ) : (
        /* Menu Catalog */
        <div className="space-y-4">
          {/* Categories Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                selectedCategory === 'ALL' ? 'bg-amber-600 text-white shadow-md' : 'bg-white text-neutral-700 hover:bg-amber-50'
              }`}
            >
              Todos os Sabores
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  selectedCategory === c.id ? 'bg-amber-600 text-white shadow-md' : 'bg-white text-neutral-700 hover:bg-amber-50'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {/* Product Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-neutral-200 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-full h-36 rounded-xl bg-neutral-100 overflow-hidden mb-3">
                    <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <h4 className="font-extrabold text-sm text-neutral-900">{p.name}</h4>
                  <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{p.description}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between">
                  <span className="font-black text-amber-950 text-base">R$ {p.price.toFixed(2)}</span>
                  <button
                    onClick={() => addToCart(p)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-xs"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Adicionar</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Floating Cart Button */}
      {cart.length > 0 && !showCartDrawer && !placedOrder && (
        <button
          onClick={() => setShowCartDrawer(true)}
          className="fixed bottom-6 right-6 z-40 bg-amber-600 text-white px-5 py-3 rounded-2xl shadow-2xl font-black text-sm flex items-center gap-3 animate-bounce"
        >
          <ShoppingBag className="w-5 h-5" />
          <span>Ver Sacola ({cart.length})</span>
          <span className="bg-amber-800 px-2.5 py-0.5 rounded-full text-xs">R$ {subtotal.toFixed(2)}</span>
        </button>
      )}

      {/* Cart Drawer & Checkout Form */}
      {showCartDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
          <div className="bg-white w-full max-w-md h-full p-6 overflow-y-auto flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex justify-between items-center pb-4 border-b border-neutral-200">
                <h3 className="font-black text-lg text-amber-950">Sua Sacola de Pastéis</h3>
                <button onClick={() => setShowCartDrawer(false)} className="p-1 hover:bg-neutral-100 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items */}
              <div className="py-4 space-y-3">
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs p-2 bg-neutral-50 rounded-xl">
                    <div>
                      <div className="font-bold text-neutral-900">{item.productName}</div>
                      <div className="text-neutral-500 font-bold">R$ {item.unitPrice.toFixed(2)}</div>
                    </div>
                    <button
                      onClick={() => setCart(cart.filter((_, i) => i !== idx))}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Delivery Address Form */}
              <div className="space-y-3 pt-4 border-t border-neutral-200 text-xs">
                <h4 className="font-bold text-neutral-900">Seus Dados de Entrega:</h4>
                <input
                  type="text"
                  placeholder="Seu Nome Completo"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
                <input
                  type="text"
                  placeholder="WhatsApp Celular (Ex: 11999998888)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Rua"
                    value={deliveryStreet}
                    onChange={(e) => setDeliveryStreet(e.target.value)}
                    className="col-span-2 p-2.5 border border-neutral-300 rounded-xl"
                  />
                  <input
                    type="text"
                    placeholder="Nº"
                    value={deliveryNumber}
                    onChange={(e) => setDeliveryNumber(e.target.value)}
                    className="p-2.5 border border-neutral-300 rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Bairro"
                  value={deliveryNeighborhood}
                  onChange={(e) => setDeliveryNeighborhood(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 space-y-3">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal:</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-neutral-600">
                  <span>Taxa de Entrega:</span>
                  <span>R$ {deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-black text-amber-950 text-base pt-2 border-t border-neutral-200">
                  <span>TOTAL:</span>
                  <span>R$ {grandTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckoutOrder}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-lg text-sm flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>CONFIRMAR PEDIDO</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
