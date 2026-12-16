import React, { useState } from 'react';
import { Pencil, Search, Trash2, UserPlus, X } from 'lucide-react';
import { Customer } from '../types';

interface CustomersViewProps {
  customers: Customer[];
  onAddCustomer: (customer: Omit<Customer, 'id'>) => string | null;
  onUpdateCustomer: (customer: Customer) => string | null;
  onDeleteCustomer: (id: number) => void;
}

export const CustomersView: React.FC<CustomersViewProps> = ({
  customers,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
}) => {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editName, setEditName] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editError, setEditError] = useState('');

  const filteredCustomers = customers.filter((c) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.mobile.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  });

  const validateCustomerFields = (n: string, m: string, e: string) => {
    if (!n.trim() || !m.trim() || !e.trim()) {
      return 'Customer name, mobile number, and email are required.';
    }
    if (!/^[0-9+\-\s]{7,15}$/.test(m.trim())) {
      return 'Please enter a valid 7 to 15 digit mobile number.';
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e.trim())) {
      return 'Please enter a valid email address.';
    }
    return null;
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateCustomerFields(name, mobile, email);
    if (validationErr) {
      setFormError(validationErr);
      return;
    }
    const err = onAddCustomer({
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
    });
    if (err) {
      setFormError(err);
      return;
    }
    setFormError('');
    setName('');
    setMobile('');
    setEmail('');
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setEditName(customer.name);
    setEditMobile(customer.mobile);
    setEditEmail(customer.email);
    setEditError('');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;
    const validationErr = validateCustomerFields(editName, editMobile, editEmail);
    if (validationErr) {
      setEditError(validationErr);
      return;
    }
    const err = onUpdateCustomer({
      id: editingCustomer.id,
      name: editName.trim(),
      mobile: editMobile.trim(),
      email: editEmail.trim(),
    });
    if (err) {
      setEditError(err);
      return;
    }
    setEditingCustomer(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-white border border-[#E5D5C3] rounded-xl p-6 h-fit">
        <h2 className="font-display text-xl font-bold text-[#3E2723] mb-4">Add Customer</h2>

        {formError && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
            {formError}
          </div>
        )}

        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#3E2723] mb-1">
              Customer Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Aarav Sharma"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] focus:outline-none focus:ring-2 focus:ring-[#795548]"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#3E2723] mb-1">
              Mobile Number
            </label>
            <input
              type="text"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="e.g., 9876543210"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] font-mono-tabular focus:outline-none focus:ring-2 focus:ring-[#795548]"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#3E2723] mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., aarav@example.com"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] focus:outline-none focus:ring-2 focus:ring-[#795548]"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] transition-colors cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Save Customer
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 bg-white border border-[#E5D5C3] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-xl font-bold text-[#3E2723]">
            Registered Customers
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#795548] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search customers..."
              className="w-full pl-9 pr-3 py-1.5 text-sm rounded-lg border border-[#E5D5C3] bg-[#FFF8E7]/40 focus:outline-none focus:ring-2 focus:ring-[#795548]"
            />
          </div>
        </div>

        {filteredCustomers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F5EBDD] text-[#3E2723] text-xs font-semibold border-b border-[#E5D5C3]">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Mobile</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5D5C3] text-sm">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-[#FFF8E7]/60">
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-[#3E2723]">
                      #{customer.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-[#2C1B18]">{customer.name}</td>
                    <td className="py-3 px-4 font-mono-tabular text-[#2C1B18]">
                      {customer.mobile}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#795548]">{customer.email}</td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(customer)}
                          aria-label={`Edit ${customer.name}`}
                          className="p-1.5 rounded-lg border border-[#E5D5C3] text-[#3E2723] hover:bg-[#F5EBDD] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteCustomer(customer.id)}
                          aria-label={`Delete ${customer.name}`}
                          className="p-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-[#F5EBDD] border border-[#E5D5C3] rounded-xl p-8 text-center">
            <p className="text-sm text-[#795548]">No matching customers found.</p>
          </div>
        )}
      </div>

      {/* Edit Customer Modal */}
      {editingCustomer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5D5C3] rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#3E2723]">Edit Customer</h3>
              <button
                type="button"
                onClick={() => setEditingCustomer(null)}
                className="p-1.5 rounded-lg text-[#795548] hover:bg-[#F5EBDD] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editError && (
              <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#3E2723] mb-1">
                  Customer Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3]"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3E2723] mb-1">
                  Mobile Number
                </label>
                <input
                  type="text"
                  value={editMobile}
                  onChange={(e) => setEditMobile(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3] font-mono-tabular"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3E2723] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-lg border border-[#E5D5C3]"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingCustomer(null)}
                  className="px-4 py-2 text-sm font-medium rounded-lg border border-[#795548] text-[#3E2723] hover:bg-[#F5EBDD] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#3E2723] text-[#FFF8E7] hover:bg-[#2C1B18] cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
