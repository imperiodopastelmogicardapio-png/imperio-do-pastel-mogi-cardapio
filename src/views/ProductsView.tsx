import React, { useState, useEffect } from 'react';
import { apiFetch } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Product, Category } from '../types';
import { PackageCheck, Plus, Search, Edit2, Trash2, Check, X, Tags } from 'lucide-react';

export const ProductsView: React.FC = () => {
  const { currentStore } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  const fetchCatalog = () => {
    const storeId = currentStore?.id || 'store-matriz-01';
    Promise.all([
      apiFetch<Product[]>(`/products?storeId=${storeId}`),
      apiFetch<Category[]>(`/products/categories?storeId=${storeId}`),
    ]).then(([prods, cats]) => {
      setProducts(prods);
      setCategories(cats);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchCatalog();
  }, [currentStore]);

  const handleSaveProduct = async () => {
    if (!editingProduct?.name || !editingProduct?.price || !editingProduct?.categoryId) {
      alert('Preencha os campos obrigatórios: Nome, Preço e Categoria.');
      return;
    }

    try {
      const payload = {
        ...editingProduct,
        storeId: currentStore?.id || 'store-matriz-01',
        available: editingProduct.available ?? true,
        sku: editingProduct.sku || `PST-${Math.floor(100 + Math.random() * 900)}`,
        imageUrl: editingProduct.imageUrl || 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500',
      };

      if (editingProduct.id) {
        await apiFetch(`/products/${editingProduct.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }

      setShowProductModal(false);
      setEditingProduct(null);
      fetchCatalog();
    } catch (e: any) {
      alert(e.message || 'Erro ao salvar produto.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este produto do cardápio?')) return;
    try {
      await apiFetch(`/products/${id}`, { method: 'DELETE' });
      fetchCatalog();
    } catch (e: any) {
      alert(e.message || 'Erro ao excluir produto.');
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchCat = selectedCategory === 'ALL' || p.categoryId === selectedCategory;
    const matchSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-amber-950 flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-amber-600" />
            <span>Gestão de Produtos & Cardápio</span>
          </h2>
          <p className="text-xs text-neutral-500">Cadastre pastéis, adicionais, combos e categorias do restaurante</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setEditingProduct({
                name: '',
                description: '',
                price: 0,
                costPrice: 0,
                categoryId: categories[0]?.id || '',
                available: true,
              });
              setShowProductModal(true);
            }}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl flex items-center gap-1 shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Novo Produto</span>
          </button>
        </div>
      </div>

      {/* Search & Categories filter */}
      <div className="bg-white p-4 rounded-xl border border-neutral-200 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
          <input
            type="text"
            placeholder="Filtrar por nome ou SKU do pastel..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs border border-neutral-300 rounded-lg"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar text-xs">
          <button
            onClick={() => setSelectedCategory('ALL')}
            className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
              selectedCategory === 'ALL' ? 'bg-amber-600 text-white shadow-xs' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            Todas as Categorias ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  selectedCategory === cat.id ? 'bg-amber-600 text-white shadow-xs' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-neutral-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-neutral-100 text-neutral-700 font-bold uppercase text-[10px] border-b border-neutral-200">
            <tr>
              <th className="p-3">Item / Foto</th>
              <th className="p-3">SKU</th>
              <th className="p-3">Categoria</th>
              <th className="p-3">Preço de Venda</th>
              <th className="p-3">Custo Aprox.</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 font-medium">
            {filteredProducts.map((p) => {
              const catName = categories.find((c) => c.id === p.categoryId)?.name || 'Sem Categoria';

              return (
                <tr key={p.id} className="hover:bg-neutral-50">
                  <td className="p-3 flex items-center gap-3">
                    <img src={p.imageUrl} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-neutral-200" />
                    <div>
                      <span className="font-extrabold text-neutral-900 block">{p.name}</span>
                      <span className="text-[10px] text-neutral-500 line-clamp-1">{p.description}</span>
                    </div>
                  </td>
                  <td className="p-3 font-mono text-neutral-600">{p.sku}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px] border border-amber-300">
                      {catName}
                    </span>
                  </td>
                  <td className="p-3 font-black text-amber-950">R$ {p.price.toFixed(2)}</td>
                  <td className="p-3 text-neutral-500">R$ {p.costPrice?.toFixed(2) || '0.00'}</td>
                  <td className="p-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.available ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-600'
                      }`}
                    >
                      {p.available ? 'Disponível' : 'Pausado'}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => {
                        setEditingProduct(p);
                        setShowProductModal(true);
                      }}
                      className="p-1.5 hover:bg-neutral-200 text-neutral-700 rounded-lg transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-1.5 hover:bg-red-100 text-red-600 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Edit/Create Product Modal */}
      {showProductModal && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-5 border border-neutral-200 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-neutral-200">
              <h3 className="font-extrabold text-base text-amber-950">
                {editingProduct.id ? 'Editar Produto' : 'Cadastrar Novo Pastel / Produto'}
              </h3>
              <button onClick={() => setShowProductModal(false)} className="p-1 hover:bg-neutral-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">Nome do Produto:</label>
                <input
                  type="text"
                  placeholder="Ex: Pastel de Frango com Catupiry"
                  value={editingProduct.name || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Categoria:</label>
                  <select
                    value={editingProduct.categoryId || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, categoryId: e.target.value })}
                    className="w-full p-2.5 border border-neutral-300 rounded-lg font-semibold"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Código SKU:</label>
                  <input
                    type="text"
                    placeholder="PST-001"
                    value={editingProduct.sku || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                    className="w-full p-2.5 border border-neutral-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Preço de Venda R$:</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="18.50"
                    value={editingProduct.price || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                    className="w-full p-2.5 border border-neutral-300 rounded-lg font-black text-amber-950"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Custo Estimado R$:</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="5.50"
                    value={editingProduct.costPrice || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, costPrice: Number(e.target.value) })}
                    className="w-full p-2.5 border border-neutral-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Descrição / Ingredientes:</label>
                <textarea
                  rows={2}
                  placeholder="Descreva a composição do pastel..."
                  value={editingProduct.description || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">URL da Imagem:</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={editingProduct.imageUrl || ''}
                  onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-lg"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-neutral-200 flex justify-end gap-2">
              <button
                onClick={() => setShowProductModal(false)}
                className="px-4 py-2 text-xs font-bold text-neutral-600 hover:bg-neutral-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveProduct}
                className="px-5 py-2 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white rounded-lg shadow-sm"
              >
                Salvar Produto
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
