import React from 'react';
import { Coffee, IndianRupee, Printer, ShoppingBag, Users } from 'lucide-react';
import { Customer, Order, Product } from '../types';

interface DashboardViewProps {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  onNavigateOrders: () => void;
  onNewOrder: () => void;
  onViewInvoice: (orderId: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  products,
  orders,
  customers,
  onNavigateOrders,
  onNewOrder,
  onViewInvoice,
}) => {
  const totalSales = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  const recentOrders = [...orders].sort((a, b) => b.id - a.id).slice(0, 6);

  const metrics = [
    {
      label: 'Total Products',
      value: String(products.length),
      icon: Coffee,
    },
    {
      label: 'Total Orders',
      value: String(orders.length),
      icon: ShoppingBag,
    },
    {
      label: 'Total Customers',
      value: String(customers.length),
      icon: Users,
    },
    {
      label: 'Total Sales',
      value: `₹${totalSales.toFixed(2)}`,
      icon: IndianRupee,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="bg-white border border-[#E5D5C3] rounded-xl p-5 flex items-start justify-between"
            >
              <div>
                <p className="text-sm text-[#795548] font-medium">{metric.label}</p>
                <p className="text-2xl font-bold text-[#3E2723] font-mono-tabular mt-1">
                  {metric.value}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-[#F5EBDD] text-[#3E2723] flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-[#E5D5C3] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#3E2723]">Recent Orders</h2>
            <p className="text-sm text-[#795548]">
              Latest customer transactions and generated invoices
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onNavigateOrders}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-[#795548] text-[#3E2723] hover:bg-[#F5EBDD] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              View All Orders
            </button>
            <button
              type="button"
              onClick={onNewOrder}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Create Order
            </button>
          </div>
        </div>

        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5EBDD] text-[#3E2723] text-xs font-semibold border-b border-[#E5D5C3]">
                  <th className="py-3 px-4 rounded-tl-lg">Order ID</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right rounded-tr-lg">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D5C3] text-sm">
                {recentOrders.map((order) => {
                  const totalQty = order.items.reduce((acc, item) => acc + item.quantity, 0);
                  return (
                    <tr key={order.id} className="hover:bg-[#FFF8E7]/60 transition-colors">
                      <td className="py-3 px-4 font-semibold font-mono-tabular text-[#3E2723]">
                        #{order.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#2C1B18]">{order.customerName}</div>
                        <div className="text-xs text-[#795548] font-mono-tabular">
                          {order.customerMobile}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-[#2C1B18]">
                        {totalQty} items
                      </td>
                      <td className="py-3 px-4 text-right font-semibold font-mono-tabular text-[#3E2723]">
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
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#E5D5C3] text-[#3E2723] hover:bg-[#F5EBDD] transition-colors cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Bill
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-[#F5EBDD] border border-[#E5D5C3] rounded-xl p-8 text-center">
            <p className="font-semibold text-[#3E2723]">No orders recorded yet.</p>
            <p className="text-sm text-[#795548] mt-1 mb-4">
              Create your first customer order to populate sales analytics.
            </p>
            <button
              type="button"
              onClick={onNewOrder}
              className="px-4 py-2 text-sm font-medium rounded-lg bg-[#3E2723] text-[#FFF8E7] cursor-pointer"
            >
              Create First Order
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
