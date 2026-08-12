import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';
import { Product, Category, PaymentMethodType, PaymentSplit } from '../types';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  DollarSign,
  QrCode,
  User,
  ShoppingBag,
  Send,
  X,
  CreditCard,
  Banknote,
  Percent,
} from 'lucide-react';
import { ReceiptModal } from '../components/common/ReceiptModal';

export const PdvView = () => {
  const { currentStore } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart state
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [orderType, setOrderType] = useState<'COUNTER' | 'DELIVERY' | 'DINE_IN' | 'TAKEOUT'>('COUNTER');
  const [orderOrigin, setOrderOrigin] = useState<string>('PDV');
  const [customerName, setCustomerName] = useState('Cliente Balcão');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [commandNumber, setCommandNumber] = useState('');
  const [discount, setDiscount] = useState<number>(0);
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Customization modal
  const [selectedProductForOptions, setSelectedProductForOptions] = useState<Product | null>(null);
  const [selectedOptionsMap, setSelectedOptionsMap] = useState<Record<string, any[]>>({});
  const [itemNote, setItemNote] = useState('');

  // Payment modal
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentSplits, setPaymentSplits] = useState<PaymentSplit[]>([]);
  const [currentPayMethod, setCurrentPayMethod] = useState<PaymentMethodType>('DINHEIRO');
  const [currentPayAmount, setCurrentPayAmount] = useState<string>('');
  const [cashReceived, setCashReceived] = useState<string>('');

  // Completed order receipt
  const [completedOrderId, setCompletedOrderId] = useState<string | null>(null);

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

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'ALL' || p.categoryId === selectedCategory;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch && p.available;
  });

  const subtotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  const grandTotal = Math.max(0, subtotal - discount + deliveryFee);

  const handleOpenProductOptions = (prod: Product) => {
    if (prod.optionGroups && prod.optionGroups.length > 0) {
      setSelectedProductForOptions(prod);
      setSelectedOptionsMap({});
      setItemNote('');
    } else {
      // Add directly to cart if no option groups required
      addToCartDirect(prod, []);
    }
  };

  const addToCartDirect = (prod: Product, options: any[], customNote: string = '') => {
    const optionsTotal = options.reduce((sum, opt) => sum + opt.price, 0);
    const unitTotal = prod.price + optionsTotal;

    const existingIndex = cartItems.findIndex(
      (ci) => ci.productId === prod.id && JSON.stringify(ci.selectedOptions) === JSON.stringify(options)
    );

    if (existingIndex !== -1) {
      const updated = [...cartItems];
      updated[existingIndex].quantity += 1;
      updated[existingIndex].subtotal = updated[existingIndex].quantity * unitTotal;
      setCartItems(updated);
    } else {
      setCartItems([
        ...cartItems,
        {
          id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          productId: prod.id,
          productName: prod.name,
          unitPrice: unitTotal,
          quantity: 1,
          subtotal: unitTotal,
          notes: customNote,
          selectedOptions: options,
        },
      ]);
    }
    setSelectedProductForOptions(null);
  };

  const updateQuantity = (index: number, delta: number) => {
    const updated = [...cartItems];
    const newQty = updated[index].quantity + delta;
    if (newQty <= 0) {
      updated.splice(index, 1);
    } else {
      updated[index].quantity = newQty;
      updated[index].subtotal = newQty * updated[index].unitPrice;
    }
    setCartItems(updated);
  };

  const handleOpenCheckout = () => {
    if (cartItems.length === 0) return;
    setPaymentSplits([{ method: 'DINHEIRO', amount: grandTotal }]);
    setCurrentPayAmount(grandTotal.toFixed(2));
    setShowPaymentModal(true);
  };

  const handleAddPaymentSplit = () => {
    const amt = Number(currentPayAmount);
    if (!amt || amt <= 0) return;

    setPaymentSplits([...paymentSplits, { method: currentPayMethod, amount: amt }]);
    setCurrentPayAmount('');
  };

  const totalPaidInSplits = paymentSplits.reduce((sum, p) => sum + p.amount, 0);
  const remainingToPay = Math.max(0, grandTotal - totalPaidInSplits);
  const changeDue = totalPaidInSplits > grandTotal ? totalPaidInSplits - grandTotal : 0;

  const handleFinalizeSale = async () => {
    try {
      const orderData = {
        storeId: currentStore?.id || 'store-matriz-01',
        type: orderType,
        origin: orderOrigin,
        customerName,
        customerPhone,
        tableNumber: tableNumber || undefined,
        commandNumber: commandNumber || undefined,
        items: cartItems,
        subtotal,
        discount,
        deliveryFee,
        total: grandTotal,
        payments: paymentSplits,
        notes,
      };

      const newOrder = await apiFetch<any>('/orders', {
        method: 'POST',
        body: JSON.stringify(orderData),
      });

      // Clear cart and show receipt modal
      setCartItems([]);
      setShowPaymentModal(false);
      setCompletedOrderId(newOrder.id);
    } catch (err: any) {
      alert(err.message || 'Erro ao finalizar venda.');
    }
  };

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4">
      {/* Left Column: Product Catalog & Touch Menu */}
      <div className="flex-1 flex flex-col bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-xs">
        {/* Search & Category Pills */}
        <div className="p-3 bg-amber-950 text-white space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-amber-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Buscar pastel, caldo de cana ou código SKU (Ex: PST-CARNE)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-amber-900 border border-amber-700 rounded-lg text-white placeholder-amber-300 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-xs">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-bold transition-all ${
                selectedCategory === 'ALL' ? 'bg-amber-500 text-white shadow-xs' : 'bg-amber-900/60 text-amber-200 hover:bg-amber-800'
              }`}
            >
              Todos os Itens
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-semibold transition-all ${
                  selectedCategory === cat.id ? 'bg-amber-500 text-white shadow-xs' : 'bg-amber-900/60 text-amber-200 hover:bg-amber-800'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 p-3 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 custom-scrollbar">
          {filteredProducts.map((prod) => (
            <button
              key={prod.id}
              onClick={() => handleOpenProductOptions(prod)}
              className="bg-amber-50/50 hover:bg-amber-100/80 border border-amber-200/80 rounded-xl p-2.5 flex flex-col justify-between text-left transition-all hover:scale-[1.02] hover:shadow-md group active:scale-95"
            >
              <div className="w-full h-24 rounded-lg overflow-hidden mb-2 bg-neutral-100 relative">
                <img src={prod.imageUrl} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                <span className="absolute bottom-1 right-1 text-[9px] font-mono bg-black/70 text-amber-300 px-1.5 py-0.5 rounded-md">
                  {prod.sku}
                </span>
              </div>
              <div>
                <h4 className="font-extrabold text-xs text-amber-950 line-clamp-2 leading-tight">{prod.name}</h4>
                <p className="text-[10px] text-neutral-500 mt-1 line-clamp-1">{prod.description}</p>
              </div>
              <div className="mt-2 pt-2 border-t border-amber-200/60 flex items-center justify-between w-full">
                <span className="font-black text-amber-900 text-sm">R$ {prod.price.toFixed(2)}</span>
                <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                  +
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Column: Active Order Cart & Fast Checkout */}
      <div className="w-full lg:w-96 bg-white rounded-xl border border-neutral-200 shadow-lg flex flex-col overflow-hidden">
        {/* Cart Top Settings */}
        <div className="p-3 bg-amber-900 text-amber-50 border-b border-amber-800 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-black text-sm">
              <ShoppingBag className="w-4 h-4 text-amber-300" />
              <span>Carrinho de Venda</span>
            </div>
            <span className="text-xs bg-amber-800 px-2 py-0.5 rounded-full font-bold text-amber-200">
              {cartItems.length} {cartItems.length === 1 ? 'item' : 'itens'}
            </span>
          </div>

          {/* Order Type Selector */}
          <div className="grid grid-cols-4 gap-1 bg-amber-950 p-1 rounded-lg text-[10px] font-bold">
            <button
              onClick={() => {
                setOrderType('COUNTER');
                setOrderOrigin('PDV');
              }}
              className={`py-1.5 rounded-md text-center transition-all ${
                orderType === 'COUNTER' ? 'bg-amber-600 text-white' : 'text-amber-300 hover:text-white'
              }`}
            >
              Balcão
            </button>
            <button
              onClick={() => {
                setOrderType('DINE_IN');
                setOrderOrigin('Mesa');
              }}
              className={`py-1.5 rounded-md text-center transition-all ${
                orderType === 'DINE_IN' ? 'bg-amber-600 text-white' : 'text-amber-300 hover:text-white'
              }`}
            >
              Mesa
            </button>
            <button
              onClick={() => {
                setOrderType('DELIVERY');
                setOrderOrigin('Delivery');
              }}
              className={`py-1.5 rounded-md text-center transition-all ${
                orderType === 'DELIVERY' ? 'bg-amber-600 text-white' : 'text-amber-300 hover:text-white'
              }`}
            >
              Delivery
            </button>
            <button
              onClick={() => {
                setOrderType('TAKEOUT');
                setOrderOrigin('Retirada');
              }}
              className={`py-1.5 rounded-md text-center transition-all ${
                orderType === 'TAKEOUT' ? 'bg-amber-600 text-white' : 'text-amber-300 hover:text-white'
              }`}
            >
              Retirada
            </button>
          </div>

          {/* Customer / Table Inputs */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <input
              type="text"
              placeholder="Nome do Cliente"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="px-2.5 py-1.5 bg-amber-950/80 border border-amber-700/80 rounded-md text-white placeholder-amber-400 text-xs focus:outline-none"
            />
            {orderType === 'DINE_IN' ? (
              <input
                type="text"
                placeholder="Nº Mesa"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="px-2.5 py-1.5 bg-amber-950/80 border border-amber-700/80 rounded-md text-white placeholder-amber-400 text-xs focus:outline-none"
              />
            ) : orderType === 'DELIVERY' ? (
              <input
                type="text"
                placeholder="Telefone do Cliente"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="px-2.5 py-1.5 bg-amber-950/80 border border-amber-700/80 rounded-md text-white placeholder-amber-400 text-xs focus:outline-none"
              />
            ) : (
              <input
                type="text"
                placeholder="Nº Comanda (opcional)"
                value={commandNumber}
                onChange={(e) => setCommandNumber(e.target.value)}
                className="px-2.5 py-1.5 bg-amber-950/80 border border-amber-700/80 rounded-md text-white placeholder-amber-400 text-xs focus:outline-none"
              />
            )}
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 p-3 overflow-y-auto divide-y divide-neutral-100 space-y-2 custom-scrollbar">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-neutral-400 py-10">
              <ShoppingBag className="w-10 h-10 mb-2 opacity-40 text-amber-800" />
              <p className="text-xs font-semibold">Nenhum item adicionado ao carrinho</p>
              <p className="text-[10px] text-neutral-400 mt-1">Clique nos pastéis ou bebidas ao lado</p>
            </div>
          ) : (
            cartItems.map((item, idx) => (
              <div key={item.id} className="pt-2 text-xs flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="font-extrabold text-neutral-900">{item.productName}</div>
                  {item.selectedOptions.length > 0 && (
                    <div className="text-[10px] text-amber-800 mt-0.5 space-y-0.5">
                      {item.selectedOptions.map((opt: any, oidx: number) => (
                        <div key={oidx}>
                          + {opt.optionName} {opt.price > 0 ? `(R$ ${opt.price.toFixed(2)})` : ''}
                        </div>
                      ))}
                    </div>
                  )}
                  {item.notes && <div className="text-[10px] text-neutral-500 italic">Obs: {item.notes}</div>}
                  <div className="font-bold text-amber-900 mt-1">
                    {item.quantity}x R$ {item.unitPrice.toFixed(2)} = R$ {item.subtotal.toFixed(2)}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => updateQuantity(idx, -1)}
                    className="w-6 h-6 rounded-md bg-neutral-100 hover:bg-neutral-200 font-bold text-neutral-700 flex items-center justify-center"
                  >
                    -
                  </button>
                  <span className="w-5 text-center font-bold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(idx, 1)}
                    className="w-6 h-6 rounded-md bg-amber-100 hover:bg-amber-200 font-bold text-amber-900 flex items-center justify-center"
                  >
                    +
                  </button>
                  <button
                    onClick={() => updateQuantity(idx, -item.quantity)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded-md ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Totals & Checkout Button */}
        <div className="p-3 bg-neutral-50 border-t border-neutral-200 space-y-2">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-neutral-600">
              <span>Subtotal:</span>
              <span className="font-bold text-neutral-900">R$ {subtotal.toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between text-neutral-600">
              <span>Desconto (R$):</span>
              <input
                type="number"
                value={discount || ''}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-20 px-2 py-0.5 border border-neutral-300 rounded text-right font-bold text-xs"
                placeholder="0.00"
              />
            </div>

            {orderType === 'DELIVERY' && (
              <div className="flex items-center justify-between text-neutral-600">
                <span>Taxa Entrega (R$):</span>
                <input
                  type="number"
                  value={deliveryFee || ''}
                  onChange={(e) => setDeliveryFee(Number(e.target.value))}
                  className="w-20 px-2 py-0.5 border border-neutral-300 rounded text-right font-bold text-xs"
                  placeholder="0.00"
                />
              </div>
            )}

            <div className="flex justify-between text-base font-black text-amber-950 pt-2 border-t border-neutral-200">
              <span>TOTAL A PAGAR:</span>
              <span>R$ {grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <button
            disabled={cartItems.length === 0}
            onClick={handleOpenCheckout}
            className="w-full py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-extrabold rounded-xl shadow-md flex items-center justify-center gap-2 text-sm transition-all"
          >
            <Banknote className="w-5 h-5" />
            <span>PAGAR & FINALIZAR VENDA</span>
          </button>
        </div>
      </div>

      {/* Product Options Modal */}
      {selectedProductForOptions && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-5 border border-neutral-200">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-200">
              <div>
                <h3 className="font-black text-lg text-amber-950">{selectedProductForOptions.name}</h3>
                <p className="text-xs text-neutral-500">Personalize os adicionais e molhos do pastel</p>
              </div>
              <button onClick={() => setSelectedProductForOptions(null)} className="p-1 hover:bg-neutral-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="my-4 space-y-4 max-h-80 overflow-y-auto pr-1">
              {selectedProductForOptions.optionGroups?.map((group) => (
                <div key={group.id} className="bg-amber-50/60 p-3 rounded-lg border border-amber-200/80">
                  <div className="font-bold text-xs text-amber-950 mb-2 flex items-center justify-between">
                    <span>{group.name}</span>
                    <span className="text-[10px] text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      {group.required ? 'Obrigatório' : 'Opcional'}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {group.options.map((opt) => {
                      const selectedList = selectedOptionsMap[group.id] || [];
                      const isSelected = selectedList.some((o) => o.id === opt.id);

                      return (
                        <label
                          key={opt.id}
                          className={`flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                            isSelected ? 'bg-amber-600 text-white font-bold border-amber-700' : 'bg-white hover:bg-neutral-100 text-neutral-800'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {
                                let updatedGroupOptions = [...selectedList];
                                if (isSelected) {
                                  updatedGroupOptions = updatedGroupOptions.filter((o) => o.id !== opt.id);
                                } else {
                                  if (group.maxSelection === 1) {
                                    updatedGroupOptions = [opt];
                                  } else {
                                    updatedGroupOptions.push(opt);
                                  }
                                }
                                setSelectedOptionsMap({ ...selectedOptionsMap, [group.id]: updatedGroupOptions });
                              }}
                              className="hidden"
                            />
                            <span>{opt.name}</span>
                          </div>
                          <span>{opt.price > 0 ? `+ R$ ${opt.price.toFixed(2)}` : 'Grátis'}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">Observação do Item:</label>
                <input
                  type="text"
                  placeholder="Ex: sem cebola, pastel bem frito"
                  value={itemNote}
                  onChange={(e) => setItemNote(e.target.value)}
                  className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200 flex justify-end gap-2">
              <button
                onClick={() => setSelectedProductForOptions(null)}
                className="px-4 py-2 text-xs font-bold text-neutral-600 hover:bg-neutral-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  const allSelectedOpts = Object.values(selectedOptionsMap).flat();
                  addToCartDirect(selectedProductForOptions, allSelectedOpts, itemNote);
                }}
                className="px-5 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm"
              >
                Confirmar & Adicionar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Split & Checkout Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-5 border border-neutral-200 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-200">
              <h3 className="font-extrabold text-lg text-amber-950 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-600" />
                <span>Pagamento & Múltiplos Meios</span>
              </h3>
              <button onClick={() => setShowPaymentModal(false)} className="p-1 hover:bg-neutral-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs space-y-1">
              <div className="flex justify-between font-bold text-amber-950">
                <span>Total a Pagar:</span>
                <span className="text-sm">R$ {grandTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Total Lançado:</span>
                <span>R$ {totalPaidInSplits.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-emerald-700">
                <span>Resta Pagar:</span>
                <span>R$ {remainingToPay.toFixed(2)}</span>
              </div>
              {changeDue > 0 && (
                <div className="flex justify-between font-extrabold text-red-600 bg-red-100 p-2 rounded-lg mt-2">
                  <span>TROCO A DEVOLVER:</span>
                  <span className="text-base">R$ {changeDue.toFixed(2)}</span>
                </div>
              )}
            </div>

            {/* Split Form */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-700">Adicionar Forma de Pagamento:</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={currentPayMethod}
                  onChange={(e) => setCurrentPayMethod(e.target.value as PaymentMethodType)}
                  className="px-3 py-2 border border-neutral-300 rounded-lg text-xs font-semibold"
                >
                  <option value="DINHEIRO">Dinheiro</option>
                  <option value="PIX">PIX QR Code</option>
                  <option value="DEBITO">Cartão Débito</option>
                  <option value="CREDITO">Cartão Crédito</option>
                  <option value="VR">Vale Refeição (VR)</option>
                  <option value="VA">Vale Alimentação (VA)</option>
                </select>

                <input
                  type="number"
                  placeholder="Valor R$"
                  value={currentPayAmount}
                  onChange={(e) => setCurrentPayAmount(e.target.value)}
                  className="px-3 py-2 border border-neutral-300 rounded-lg text-xs font-bold text-right"
                />
              </div>

              <button
                onClick={handleAddPaymentSplit}
                className="w-full py-2 bg-neutral-800 hover:bg-neutral-900 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar Pagamento</span>
              </button>
            </div>

            {/* Added Splits List */}
            <div className="space-y-1.5 max-h-36 overflow-y-auto border-t border-neutral-200 pt-3">
              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Formas Lançadas:</span>
              {paymentSplits.map((p, pidx) => (
                <div key={pidx} className="flex justify-between items-center text-xs p-2 bg-neutral-100 rounded-lg font-semibold">
                  <span>{p.method}</span>
                  <div className="flex items-center gap-2">
                    <span>R$ {p.amount.toFixed(2)}</span>
                    <button
                      onClick={() => setPaymentSplits(paymentSplits.filter((_, i) => i !== pidx))}
                      className="text-red-500 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleFinalizeSale}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl shadow-md text-sm flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              <span>CONFIRMAR & CONCLUIR PEDIDO</span>
            </button>
          </div>
        </div>
      )}

      {/* Completed Receipt Modal */}
      <ReceiptModal orderId={completedOrderId} onClose={() => setCompletedOrderId(null)} />
    </div>
  );
};
