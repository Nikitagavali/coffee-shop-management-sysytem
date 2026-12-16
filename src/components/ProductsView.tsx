import React, { useState } from 'react';
import { Coffee, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { PRESET_IMAGE_OPTIONS } from '../data/seedData';
import { Product, ProductCategory } from '../types';

interface ProductsViewProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: number) => void;
}

const CATEGORIES: ProductCategory[] = [
  'Hot Coffee',
  'Cold Beverages',
  'Tea & Infusions',
  'Snacks & Bakery',
];

export const ProductsView: React.FC<ProductsViewProps> = ({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Hot Coffee');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(PRESET_IMAGE_OPTIONS[0].value);
  const [formError, setFormError] = useState('');

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setCategory('Hot Coffee');
    setPrice('');
    setDescription('');
    setImage(PRESET_IMAGE_OPTIONS[0].value);
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setCategory(product.category);
    setPrice(String(product.price));
    setDescription(product.description);
    setImage(product.image);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = parseFloat(price);
    if (!name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setFormError('Please enter a valid non-negative price.');
      return;
    }

    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        name: name.trim(),
        category,
        price: Number(numericPrice.toFixed(2)),
        description: description.trim() || 'Freshly prepared in-house.',
        image,
      });
    } else {
      onAddProduct({
        name: name.trim(),
        category,
        price: Number(numericPrice.toFixed(2)),
        description: description.trim() || 'Freshly prepared in-house.',
        image,
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-[#E5D5C3] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#795548] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#E5D5C3] bg-[#FFF8E7]/40 focus:outline-none focus:ring-2 focus:ring-[#795548]"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#F5EBDD] rounded-lg overflow-x-auto">
            {['All', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-white text-[#3E2723] shadow-sm'
                    : 'text-[#795548] hover:text-[#3E2723]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-white border border-[#E5D5C3] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="h-44 bg-[#F5EBDD] border-b border-[#E5D5C3] relative overflow-hidden flex items-center justify-center">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center text-[#795548]">
                    <Coffee className="w-8 h-8 mb-1" />
                    <span className="text-xs">{product.name}</span>
                  </div>
                )}
              </div>

              <div className="p-4 flex flex-col flex-1">
                <div className="text-xs text-[#795548] mb-1">{product.category}</div>
                <div className="flex items-baseline justify-between gap-2 mb-2">
                  <h3 className="font-bold text-[#3E2723] text-base">{product.name}</h3>
                  <span className="font-mono-tabular font-bold text-[#3E2723] text-sm">
                    ₹{product.price.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-[#795548] leading-relaxed flex-1 mb-4">
                  {product.description}
                </p>

                <div className="flex items-center gap-2 pt-3 border-t border-[#E5D5C3]">
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-[#795548] text-[#3E2723] hover:bg-[#F5EBDD] transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProduct(product.id)}
                    aria-label={`Delete ${product.name}`}
                    className="inline-flex items-center justify-center px-3 py-2 text-xs font-medium rounded-lg border border-red-200 text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-[#E5D5C3] rounded-xl p-10 text-center">
          <p className="font-semibold text-[#3E2723]">No products found.</p>
          <p className="text-sm text-[#795548] mt-1 mb-4">
            Adjust your search filter or add a new item to the menu.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[#3E2723] text-[#FFF8E7] cursor-pointer"
          >
            Add First Product
          </button>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5D5C3] rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-[#3E2723]">
                {editingProduct ? `Edit ${editingProduct.name}` : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-[#795548] hover:bg-[#F5EBDD] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#3E2723] mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Caramel Macchiato"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] focus:outline-none focus:ring-2 focus:ring-[#795548]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#3E2723] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProductCategory)}
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] bg-white focus:outline-none focus:ring-2 focus:ring-[#795548]"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#3E2723] mb-1">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="160.00"
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#795548]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3E2723] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of ingredients and serving style"
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] focus:outline-none focus:ring-2 focus:ring-[#795548]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#3E2723] mb-1">
                    Preset Studio Image
                  </label>
                  <select
                    value={PRESET_IMAGE_OPTIONS.some((o) => o.value === image) ? image : ''}
                    onChange={(e) => {
                      if (e.target.value) setImage(e.target.value);
                    }}
                    className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] bg-white focus:outline-none focus:ring-2 focus:ring-[#795548]"
                  >
                    {PRESET_IMAGE_OPTIONS.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#3E2723] mb-1">
                    Or Upload Custom Image
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="w-full text-xs text-[#795548] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border file:border-[#E5D5C3] file:bg-[#F5EBDD] file:text-[#3E2723] file:font-medium"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#E5D5C3]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-[#795548] text-[#3E2723] hover:bg-[#F5EBDD] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] cursor-pointer"
                >
                  {editingProduct ? 'Update Product' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
