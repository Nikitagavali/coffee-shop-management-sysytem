import React, { useState } from 'react';
import { Plus, Receipt, Search, Trash2, X } from 'lucide-react';
import { Customer, Order, OrderItem, Product } from '../types';

interface OrdersViewProps {
  orders: Order[];
  products: Product[];
  customers: Customer[];
  isCreating: boolean;
  onSetCreating: (open: boolean) => void;
  onCreateOrder: (customerId: number, items: OrderItem[]) => number;
  onViewInvoice: (orderId: number) => void;
}

interface DraftRow {
  rowKey: number;
  productId: number;
  quantity: number;
}

export const OrdersView: React.FC<OrdersViewProps> = ({
  orders,
  products,
  customers,
  isCreating,
  onSetCreating,
  onCreateOrder,
  onViewInvoice,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(
    customers[0] ? String(customers[0].id) : ''
  );
  const [draftRows, setDraftRows] = useState<DraftRow[]>([
    { rowKey: 1, productId: products[0]?.id ?? 0, quantity: 1 },
  ]);
  const [error, setError] = useState('');

  const filteredOrders = [...orders]
    .sort((a, b) => b.id - a.id)
    .filter((o) => {
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        String(o.id).includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerMobile.includes(q)
      );
    });

  const handleAddRow = () => {
    setDraftRows((prev) => [
      ...prev,
      { rowKey: Date.now(), productId: products[0]?.id ?? 0, quantity: 1 },
    ]);
  };

  const handleRemoveRow = (rowKey: number) => {
    if (draftRows.length <= 1) return;
    setDraftRows((prev) => prev.filter((r) => r.rowKey !== rowKey));
  };

  const updateRow = (rowKey: number, patch: Partial<DraftRow>) => {
    setDraftRows((prev) =>
      prev.map((row) => (row.rowKey === rowKey ? { ...row, ...patch } : row))
    );
  };

  const computedItems: OrderItem[] = draftRows
    .map((row): OrderItem | null => {
      const product = products.find((p) => p.id === row.productId);
      if (!product) return null;
      const qty = Math.max(1, row.quantity);
      return {
        productId: product.id,
        productName: product.name,
        category: product.category,
        quantity: qty,
        unitPrice: product.price,
        lineTotal: Number((product.price * qty).toFixed(2)),
      };
    })
    .filter((item): item is OrderItem => item !== null);

  const subtotal = computedItems.reduce((sum, item) => sum + item.lineTotal, 0);
  const tax = Number((subtotal * 0.05).toFixed(2));
  const grandTotal = Number((subtotal + tax).toFixed(2));

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      setError('Please select a customer.');
      return;
    }
    if (computedItems.length === 0) {
      setError('Please select at least one valid product.');
      return;
    }

    // Merge duplicate products cleanly
    const mergedMap = new Map<number, OrderItem>();
    for (const item of computedItems) {
      const existing = mergedMap.get(item.productId);
      if (existing) {
        const newQty = existing.quantity + item.quantity;
        mergedMap.set(item.productId, {
          ...existing,
          quantity: newQty,
          lineTotal: Number((existing.unitPrice * newQty).toFixed(2)),
        });
      } else {
        mergedMap.set(item.productId, item);
      }
    }

    setError('');
    const newOrderId = onCreateOrder(Number(selectedCustomerId), Array.from(mergedMap.values()));
    setDraftRows([{ rowKey: Date.now(), productId: products[0]?.id ?? 0, quantity: 1 }]);
    onSetCreating(false);
    onViewInvoice(newOrderId);
  };

  return (
    <div className="space-y-6">
      {isCreating && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-[#E5D5C3] rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl font-bold text-[#3E2723]">Create New Order</h2>
              <button
                type="button"
                onClick={() => onSetCreating(false)}
                className="p-1.5 rounded-lg text-[#795548] hover:bg-[#F5EBDD] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmitOrder} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#3E2723] mb-1.5">
                  Select Customer
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#E5D5C3] bg-white focus:outline-none focus:ring-2 focus:ring-[#795548]"
                  required
                >
                  <option value="">-- Choose Customer --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.mobile})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-[#3E2723]">Order Items</span>
                  <button
                    type="button"
                    onClick={handleAddRow}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#795548] text-[#3E2723] hover:bg-[#F5EBDD] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Item
                  </button>
                </div>

                <div className="overflow-x-auto border border-[#E5D5C3] rounded-lg">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-[#F5EBDD] text-[#3E2723] text-xs font-semibold border-b border-[#E5D5C3]">
                        <th className="py-2.5 px-3">Product</th>
                        <th className="py-2.5 px-3 w-24">Qty</th>
                        <th className="py-2.5 px-3 text-right">Unit Price</th>
                        <th className="py-2.5 px-3 text-right">Line Total</th>
                        <th className="py-2.5 px-3 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5D5C3]">
                      {draftRows.map((row) => {
                        const product = products.find((p) => p.id === row.productId);
                        const unitPrice = product?.price ?? 0;
                        const lineTotal = unitPrice * Math.max(1, row.quantity);
                        return (
                          <tr key={row.rowKey}>
                            <td className="py-2.5 px-3">
                              <select
                                value={row.productId}
                                onChange={(e) =>
                                  updateRow(row.rowKey, { productId: Number(e.target.value) })
                                }
                                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-[#E5D5C3] bg-white"
                              >
                                {products.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name} (₹{p.price.toFixed(2)})
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2.5 px-3">
                              <input
                                type="number"
                                min={1}
                                value={row.quantity}
                                onChange={(e) =>
                                  updateRow(row.rowKey, {
                                    quantity: Math.max(1, parseInt(e.target.value || '1', 10)),
                                  })
                                }
                                className="w-full px-2.5 py-1.5 text-sm rounded-lg border border-[#E5D5C3] font-mono-tabular"
                              />
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono-tabular text-[#795548]">
                              ₹{unitPrice.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono-tabular font-semibold text-[#3E2723]">
                              ₹{lineTotal.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => handleRemoveRow(row.rowKey)}
                                disabled={draftRows.length <= 1}
                                className="p-1.5 rounded text-red-700 hover:bg-red-50 disabled:opacity-30 cursor-pointer"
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
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => onSetCreating(false)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-[#795548] text-[#3E2723] hover:bg-[#F5EBDD] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] cursor-pointer"
                >
                  Save Order &amp; Generate Bill
                </button>
              </div>
            </form>
          </div>

          <div className="bg-[#F5EBDD] border border-[#E5D5C3] rounded-xl p-6 h-fit">
            <h3 className="font-display text-lg font-bold text-[#3E2723] mb-4">Order Summary</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-[#795548]">Subtotal</span>
                <span className="font-mono-tabular font-semibold text-[#3E2723]">
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#795548]">GST (5%)</span>
                <span className="font-mono-tabular font-semibold text-[#3E2723]">
                  ₹{tax.toFixed(2)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#E5D5C3] flex justify-between text-base font-bold text-[#3E2723]">
                <span>Grand Total</span>
                <span className="font-mono-tabular">₹{grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search & History */}
      <div className="bg-white border border-[#E5D5C3] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#795548] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Order ID, customer name, or mobile..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-[#E5D5C3] bg-[#FFF8E7]/40 focus:outline-none focus:ring-2 focus:ring-[#795548]"
          />
        </div>

        {!isCreating && (
          <button
            type="button"
            onClick={() => onSetCreating(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Order
          </button>
        )}
      </div>

      <div className="bg-white border border-[#E5D5C3] rounded-xl p-6">
        <h2 className="font-display text-xl font-bold text-[#3E2723] mb-4">Order History</h2>

        {filteredOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5EBDD] text-[#3E2723] text-xs font-semibold border-b border-[#E5D5C3]">
                  <th className="py-3 px-4">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items Ordered</th>
                  <th className="py-3 px-4 text-right">Subtotal</th>
                  <th className="py-3 px-4 text-right">GST (5%)</th>
                  <th className="py-3 px-4 text-right">Grand Total</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D5C3] text-sm">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FFF8E7]/60">
                    <td className="py-3 px-4 font-semibold font-mono-tabular text-[#3E2723]">
                      #{order.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-[#2C1B18]">{order.customerName}</div>
                      <div className="text-xs text-[#795548] font-mono-tabular">
                        {order.customerMobile}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#2C1B18]">
                      {order.items.map((item) => `${item.productName} ×${item.quantity}`).join(', ')}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular">
                      ₹{order.subtotal.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular text-[#795548]">
                      ₹{order.taxAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-bold text-[#3E2723]">
                      ₹{order.totalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#795548] font-mono-tabular">
                      {new Date(order.orderDate).toLocaleString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onViewInvoice(order.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E5D5C3] text-[#3E2723] hover:bg-[#F5EBDD] cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        View Bill
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-[#F5EBDD] border border-[#E5D5C3] rounded-xl p-8 text-center">
            <p className="font-semibold text-[#3E2723]">No matching orders found.</p>
          </div>
        )}
      </div>
    </div>
  );
};
