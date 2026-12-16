import React, { useEffect, useState } from 'react';
import {
  Coffee,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Receipt,
  ShoppingBag,
  Users,
  X,
} from 'lucide-react';
import { BillingView } from './components/BillingView';
import { CustomersView } from './components/CustomersView';
import { DashboardView } from './components/DashboardView';
import { LoginView } from './components/LoginView';
import { OrdersView } from './components/OrdersView';
import { ProductsView } from './components/ProductsView';
import { INITIAL_CUSTOMERS, INITIAL_ORDERS, INITIAL_PRODUCTS } from './data/seedData';
import { ActiveTab, Customer, Order, OrderItem, Product } from './types';

const STORAGE_KEYS = {
  AUTH: 'coffee_shop_admin_user',
  PRODUCTS: 'coffee_shop_products_v3',
  CUSTOMERS: 'coffee_shop_customers_v1',
  ORDERS: 'coffee_shop_orders_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function loadInitialProducts(): Product[] {
  const v3 = readStorage<Product[] | null>(STORAGE_KEYS.PRODUCTS, null);
  if (v3) return v3;
  const previous = readStorage<Product[]>('coffee_shop_products_v2', []);
  const customItems = previous.filter(
    (p) => p.id > 20 && !INITIAL_PRODUCTS.some((seed) => seed.id === p.id)
  );
  return [...INITIAL_PRODUCTS, ...customItems];
}

export default function App() {
  const [adminUser, setAdminUser] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEYS.AUTH)
  );
  const [products, setProducts] = useState<Product[]>(loadInitialProducts);
  const [customers, setCustomers] = useState<Customer[]>(() =>
    readStorage<Customer[]>(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS)
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(
    orders[0]?.id ?? null
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'warning'; text: string } | null>(
    null
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CUSTOMERS, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  const showNotice = (text: string, type: 'success' | 'warning' = 'success') => {
    setNotice({ type, text });
  };

  const handleLogin = (username: string) => {
    localStorage.setItem(STORAGE_KEYS.AUTH, username);
    setAdminUser(username);
    setActiveTab('dashboard');
    showNotice(`Welcome back, ${username}.`);
  };

  const handleLogout = () => {
    localStorage.removeItem(STORAGE_KEYS.AUTH);
    setAdminUser(null);
    setNotice(null);
  };

  const handleAddProduct = (data: Omit<Product, 'id'>) => {
    const nextId = products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;
    setProducts((prev) => [{ id: nextId, ...data }, ...prev]);
    showNotice(`Product '${data.name}' added successfully.`);
  };

  const handleUpdateProduct = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    showNotice(`Product '${updated.name}' updated successfully.`);
  };

  const handleDeleteProduct = (id: number) => {
    const linked = orders.some((o) => o.items.some((i) => i.productId === id));
    if (linked) {
      showNotice(
        'Cannot delete this product because it is referenced in existing orders.',
        'warning'
      );
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showNotice('Product deleted successfully.');
  };

  const handleAddCustomer = (data: Omit<Customer, 'id'>): string | null => {
    if (customers.some((c) => c.mobile === data.mobile)) {
      return 'A customer with this mobile number already exists.';
    }
    const nextId = customers.length > 0 ? Math.max(...customers.map((c) => c.id)) + 1 : 1;
    setCustomers((prev) => [{ id: nextId, ...data }, ...prev]);
    showNotice(`Customer '${data.name}' added successfully.`);
    return null;
  };

  const handleUpdateCustomer = (updated: Customer): string | null => {
    if (customers.some((c) => c.id !== updated.id && c.mobile === updated.mobile)) {
      return 'Another customer already uses this mobile number.';
    }
    setCustomers((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    showNotice('Customer details updated successfully.');
    return null;
  };

  const handleDeleteCustomer = (id: number) => {
    const hasOrders = orders.some((o) => o.customerId === id);
    if (hasOrders) {
      showNotice('Cannot delete customer because they have existing orders.', 'warning');
      return;
    }
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    showNotice('Customer deleted successfully.');
  };

  const handleCreateOrder = (customerId: number, items: OrderItem[]): number => {
    const customer = customers.find((c) => c.id === customerId);
    const nextId = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 101;
    const subtotal = Number(items.reduce((sum, i) => sum + i.lineTotal, 0).toFixed(2));
    const taxAmount = Number((subtotal * 0.05).toFixed(2));
    const totalAmount = Number((subtotal + taxAmount).toFixed(2));

    const newOrder: Order = {
      id: nextId,
      customerId,
      customerName: customer?.name ?? 'Walk-in Customer',
      customerMobile: customer?.mobile ?? '',
      customerEmail: customer?.email ?? '',
      orderDate: new Date().toISOString(),
      items,
      subtotal,
      taxAmount,
      totalAmount,
      paymentStatus: 'Paid',
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSelectedInvoiceId(nextId);
    showNotice(`Order #${nextId} created and invoice generated.`);
    return nextId;
  };

  const openNewOrderFlow = () => {
    setActiveTab('orders');
    setIsCreatingOrder(true);
    setMobileMenuOpen(false);
  };

  const openInvoice = (orderId: number) => {
    setSelectedInvoiceId(orderId);
    setActiveTab('billing');
    setMobileMenuOpen(false);
  };

  if (!adminUser) {
    return <LoginView onLogin={handleLogin} />;
  }

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Coffee },
    { id: 'orders', label: 'Orders', icon: ShoppingBag },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'billing', label: 'Billing', icon: Receipt },
  ];

  const pageTitles: Record<ActiveTab, string> = {
    dashboard: 'Dashboard Overview',
    products: 'Product Management',
    orders: 'Order Management',
    customers: 'Customer Management',
    billing: 'Billing & Printable Invoice',
  };

  return (
    <div className="min-h-screen flex bg-[#FFF8E7] text-[#2C1B18]">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex w-64 shrink-0 bg-[#3E2723] text-[#FFF8E7] flex-col p-4">
        <div className="px-2 py-2 mb-6">
          <div className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight">
            <Coffee className="w-6 h-6 text-[#F5EBDD]" />
            <span>Roast &amp; Crumb</span>
          </div>
          <p className="text-xs text-[#FFF8E7]/65 mt-1">Coffee Shop Admin</p>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'orders') setIsCreatingOrder(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#FFF8E7] text-[#3E2723] font-semibold'
                    : 'text-[#FFF8E7]/80 hover:bg-white/10 hover:text-[#FFF8E7]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-white/15 space-y-2">
          <div className="px-2 text-xs text-[#FFF8E7]/70">
            Signed in as <strong className="text-[#FFF8E7]">{adminUser}</strong>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-amber-200 hover:bg-white/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 bg-[#3E2723] text-[#FFF8E7] flex flex-col p-4 z-10">
            <div className="flex items-center justify-between px-2 py-2 mb-6">
              <span className="font-display text-xl font-bold">Roast &amp; Crumb</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 text-[#FFF8E7]/80 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium cursor-pointer ${
                      active
                        ? 'bg-[#FFF8E7] text-[#3E2723] font-semibold'
                        : 'text-[#FFF8E7]/80 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-amber-200 hover:bg-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Logout</span>
            </button>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="no-print bg-white border-b border-[#E5D5C3] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E5D5C3] text-[#3E2723] cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="font-display text-xl font-bold text-[#3E2723]">
              {pageTitles[activeTab]}
            </h1>
          </div>

          <button
            type="button"
            onClick={openNewOrderFlow}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Order
          </button>
        </header>

        <main className="p-6 flex-1 max-w-[1400px] w-full mx-auto">
          {notice && (
            <div
              className={`no-print mb-5 px-4 py-3 rounded-lg border flex items-center justify-between text-sm ${
                notice.type === 'warning'
                  ? 'bg-amber-50 border-amber-200 text-amber-900'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-900'
              }`}
            >
              <span>{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <DashboardView
              products={products}
              orders={orders}
              customers={customers}
              onNavigateOrders={() => setActiveTab('orders')}
              onNewOrder={openNewOrderFlow}
              onViewInvoice={openInvoice}
            />
          )}

          {activeTab === 'products' && (
            <ProductsView
              products={products}
              onAddProduct={handleAddProduct}
              onUpdateProduct={handleUpdateProduct}
              onDeleteProduct={handleDeleteProduct}
            />
          )}

          {activeTab === 'orders' && (
            <OrdersView
              orders={orders}
              products={products}
              customers={customers}
              isCreating={isCreatingOrder}
              onSetCreating={setIsCreatingOrder}
              onCreateOrder={handleCreateOrder}
              onViewInvoice={openInvoice}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersView
              customers={customers}
              onAddCustomer={handleAddCustomer}
              onUpdateCustomer={handleUpdateCustomer}
              onDeleteCustomer={handleDeleteCustomer}
            />
          )}

          {activeTab === 'billing' && (
            <BillingView
              orders={orders}
              selectedOrderId={selectedInvoiceId}
              onSelectOrder={setSelectedInvoiceId}
              onNewOrder={openNewOrderFlow}
            />
          )}
        </main>
      </div>
    </div>
  );
}
