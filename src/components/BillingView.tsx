import React from 'react';
import { Plus, Printer } from 'lucide-react';
import { Order } from '../types';

interface BillingViewProps {
  orders: Order[];
  selectedOrderId: number | null;
  onSelectOrder: (orderId: number) => void;
  onNewOrder: () => void;
}

export const BillingView: React.FC<BillingViewProps> = ({
  orders,
  selectedOrderId,
  onSelectOrder,
  onNewOrder,
}) => {
  const sortedOrders = [...orders].sort((a, b) => b.id - a.id);
  const selectedOrder =
    sortedOrders.find((o) => o.id === selectedOrderId) || sortedOrders[0] || null;

  return (
    <div className="space-y-6">
      <div className="no-print bg-white border border-[#E5D5C3] rounded-xl p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex-1 min-w-[260px] max-w-md">
          <label htmlFor="invoice-picker" className="block text-xs font-medium text-[#795548] mb-1.5">
            Select Customer Order Invoice
          </label>
          <select
            id="invoice-picker"
            value={selectedOrder ? selectedOrder.id : ''}
            onChange={(e) => onSelectOrder(Number(e.target.value))}
            className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] bg-white focus:outline-none focus:ring-2 focus:ring-[#795548]"
          >
            {sortedOrders.length === 0 ? (
              <option value="">No invoices available</option>
            ) : (
              sortedOrders.map((order) => (
                <option key={order.id} value={order.id}>
                  Invoice #{order.id} — {order.customerName} (₹{order.totalAmount.toFixed(2)})
                </option>
              ))
            )}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNewOrder}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-[#795548] text-[#3E2723] hover:bg-[#F5EBDD] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Order
          </button>
          {selectedOrder && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Bill
            </button>
          )}
        </div>
      </div>

      {selectedOrder ? (
        <div className="print-container bg-white border border-[#E5D5C3] rounded-xl p-8 max-w-3xl mx-auto">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-6 border-b border-[#E5D5C3]">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#3E2723]">
                Roast &amp; Crumb Coffee House
              </h2>
              <p className="text-sm text-[#795548] mt-1">
                42 Brewmaster Lane, Indiranagar, Bengaluru 560038
              </p>
              <p className="text-sm text-[#795548] font-mono-tabular">
                Phone: +91 98765 43210
              </p>
            </div>

            <div className="sm:text-right">
              <div className="text-xs font-semibold text-[#795548]">Tax Invoice</div>
              <div className="text-2xl font-bold font-mono-tabular text-[#3E2723] mt-0.5">
                INV-{String(selectedOrder.id).padStart(4, '0')}
              </div>
              <div className="text-xs text-[#795548] font-mono-tabular mt-1">
                {new Date(selectedOrder.orderDate).toLocaleString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <div className="text-xs text-[#795548] mb-1">Billed To</div>
              <div className="font-bold text-[#3E2723]">{selectedOrder.customerName}</div>
              <div className="text-[#795548] font-mono-tabular">
                {selectedOrder.customerMobile}
              </div>
              <div className="text-[#795548]">{selectedOrder.customerEmail}</div>
            </div>

            <div className="sm:text-right">
              <div className="text-xs text-[#795548] mb-1">Payment Status</div>
              <div className="font-semibold text-[#3E2723]">{selectedOrder.paymentStatus}</div>
            </div>
          </div>

          <div className="overflow-x-auto mb-6">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F5EBDD] text-[#3E2723] text-xs font-semibold border-b border-[#E5D5C3]">
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Product Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Unit Price</th>
                  <th className="py-3 px-4 text-right">Qty</th>
                  <th className="py-3 px-4 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D5C3]">
                {selectedOrder.items.map((item, idx) => (
                  <tr key={`${item.productId}-${idx}`}>
                    <td className="py-3 px-4 font-mono-tabular text-[#795548]">{idx + 1}</td>
                    <td className="py-3 px-4 font-medium text-[#2C1B18]">{item.productName}</td>
                    <td className="py-3 px-4 text-xs text-[#795548]">{item.category}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular">
                      ₹{item.unitPrice.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular">{item.quantity}</td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#3E2723]">
                      ₹{item.lineTotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#795548]">Subtotal</span>
                <span className="font-mono-tabular font-semibold text-[#3E2723]">
                  ₹{selectedOrder.subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#795548]">GST (5%)</span>
                <span className="font-mono-tabular font-semibold text-[#3E2723]">
                  ₹{selectedOrder.taxAmount.toFixed(2)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#E5D5C3] flex justify-between text-lg font-bold text-[#3E2723]">
                <span>Grand Total</span>
                <span className="font-mono-tabular">
                  ₹{selectedOrder.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-4 border-t border-[#E5D5C3] text-center text-xs text-[#795548]">
            Thank you for visiting Roast &amp; Crumb Coffee House. Have a freshly brewed day!
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E5D5C3] rounded-xl p-10 text-center">
          <p className="font-semibold text-[#3E2723]">No invoices generated yet.</p>
          <p className="text-sm text-[#795548] mt-1 mb-4">
            Create an order to generate a printable customer invoice.
          </p>
          <button
            type="button"
            onClick={onNewOrder}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[#3E2723] text-[#FFF8E7] cursor-pointer"
          >
            Create Order
          </button>
        </div>
      )}
    </div>
  );
};
