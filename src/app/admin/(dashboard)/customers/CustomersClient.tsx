'use client';

import React, { useState, useTransition } from 'react';
import {
  Plus,
  Search,
  Calendar,
  Eye,
  Trash2,
  X,
  ShoppingBag,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { Customer, Product, Purchase } from '@/lib/data/recolteData';
import { formatCurrency, formatDate } from '@/lib/utils';
import { CustomerDossierModal } from '@/components/admin/CustomerDossierModal';
import { RecordPurchaseModal } from '@/components/admin/RecordPurchaseModal';
import { toast } from 'sonner';
import {
  createCustomerAction,
  deleteCustomerAction,
  recordPurchaseFromCustomerAction,
  getCustomerDossierDataAction,
} from './actions';

interface CustomersClientProps {
  initialCustomers: Customer[];
  allProducts: Product[];
  allPurchases: Purchase[];
}

export function CustomersClient({
  initialCustomers,
  allProducts,
  allPurchases,
}: CustomersClientProps) {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isPending, startTransition] = useTransition();

  // Add Customer Modal
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [initialProductId, setInitialProductId] = useState<number | ''>('');
  const [initialQuantity, setInitialQuantity] = useState<number | ''>(1);
  const [createdNotice, setCreatedNotice] = useState<{
    name: string;
    code: string;
    phone: string;
    pass: string;
  } | null>(null);

  // Customer Dossier Modal
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showDossierModal, setShowDossierModal] = useState(false);
  const [dossierPurchases, setDossierPurchases] = useState<Purchase[]>([]);

  // POS Purchase Modal
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [preselectedCustId, setPreselectedCustId] = useState<number | undefined>(undefined);

  // Delete Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);

  // Filtered customer list
  const filteredCustomers = customers.filter((c) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      q === '' ||
      c.name.toLowerCase().includes(q) ||
      c.customer_code.toLowerCase().includes(q) ||
      c.phone.includes(q);

    if (!matchesSearch) return false;

    if (startDate && new Date(c.created_at) < new Date(startDate)) return false;
    if (endDate && new Date(c.created_at) > new Date(endDate + 'T23:59:59')) return false;

    return true;
  });

  async function handleOpenDossier(customer: Customer) {
    setSelectedCustomer(customer);
    // Filter purchases for this customer
    const userPurchases = allPurchases.filter((p) => p.customer_id === customer.id);
    setDossierPurchases(userPurchases);
    setShowDossierModal(true);

    // Fetch latest fresh data
    const res = await getCustomerDossierDataAction(customer.id);
    if (res.success && res.dossier) {
      setDossierPurchases(res.dossier.purchases);
    }
  }

  function handleOpenAddPurchase(customerId: number) {
    setPreselectedCustId(customerId);
    setShowPurchaseModal(true);
  }

  async function handleSaveCustomer(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newPhone.trim()) {
      toast.error('Name and Phone are required.');
      return;
    }

    startTransition(async () => {
      const res = await createCustomerAction({
        name: newName,
        phone: newPhone,
        notes: newNotes,
        initial_product_id: initialProductId ? Number(initialProductId) : undefined,
        initial_quantity: initialQuantity ? Number(initialQuantity) : undefined,
      });

      if (res.success && res.customer) {
        setCustomers((prev) => [res.customer!, ...prev]);
        setCreatedNotice({
          name: res.customer.name,
          code: res.customer.customer_code,
          phone: res.customer.phone,
          pass: res.customer.phone.slice(-6),
        });
        toast.success(`Customer ${res.customer.name} created successfully!`);
        setShowAddCustomerModal(false);
        // Reset form
        setNewName('');
        setNewPhone('');
        setNewNotes('');
        setInitialProductId('');
        setInitialQuantity(1);
      } else {
        toast.error(res.error || 'Failed to create customer.');
      }
    });
  }

  async function handleDeleteCustomer() {
    if (!customerToDelete) return;
    startTransition(async () => {
      const res = await deleteCustomerAction(customerToDelete.id);
      if (res.success) {
        setCustomers((prev) => prev.filter((c) => c.id !== customerToDelete.id));
        toast.success(`Customer ${customerToDelete.name} deleted.`);
        setShowDeleteModal(false);
        setCustomerToDelete(null);
      } else {
        toast.error(res.error || 'Failed to delete customer.');
      }
    });
  }

  async function handleSavePurchase(data: {
    customer_id: number;
    purchased_at: string;
    notes?: string;
    items: {
      product_id: number;
      quantity: number;
      unit_price: number;
    }[];
  }) {
    const res = await recordPurchaseFromCustomerAction(data);
    if (res.success && res.purchase) {
      // Update local customers spend
      setCustomers((prev) =>
        prev.map((c) => {
          if (c.id === data.customer_id) {
            return {
              ...c,
              total_spent: (c.total_spent || 0) + res.purchase!.total_amount,
              total_orders: (c.total_orders || 0) + 1,
            };
          }
          return c;
        })
      );
    } else {
      throw new Error(res.error);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Customer Directory</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registered salon patrons, shade preferences, lifetime spend, and purchase records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddCustomerModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-semibold shadow-md shadow-rose-500/20 transition cursor-pointer self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Account Creation Notice Banner */}
      {createdNotice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start justify-between gap-4 animate-in fade-in">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-900">
                Customer Created: {createdNotice.name} ({createdNotice.code})
              </div>
              <div className="text-[11px] text-emerald-700 mt-0.5">
                Client Portal login credentials: Phone{' '}
                <span className="font-mono font-bold">{createdNotice.phone}</span> &bull; Default
                Password: <span className="font-mono font-bold">{createdNotice.pass}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCreatedNotice(null)}
            className="text-emerald-700 hover:text-emerald-900 p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filters Toolbar */}
      <div className="bg-white p-3.5 rounded-2xl border border-rose-100 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="w-full md:w-80 relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, code..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-600">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent outline-none text-xs text-slate-700"
            />
            <span className="text-slate-300">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent outline-none text-xs text-slate-700"
            />
          </div>

          {(search || startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStartDate('');
                setEndDate('');
              }}
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Customer Datatable */}
      <div className="bg-white rounded-2xl border border-rose-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-rose-50/50 border-b border-rose-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4 text-left whitespace-nowrap">Customer Code</th>
                <th className="py-3 px-4 text-left whitespace-nowrap">Customer Name</th>
                <th className="py-3 px-4 text-left whitespace-nowrap">Phone Number</th>
                <th className="py-3 px-4 text-left whitespace-nowrap">Registered</th>
                <th className="py-3 px-4 text-left whitespace-nowrap">Last Purchase &amp; Shade Breakdown</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Total Spend</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredCustomers.length > 0 ? (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="hover:bg-rose-50/25 transition group">
                    {/* Customer Code */}
                    <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200">
                        {cust.customer_code}
                      </span>
                    </td>

                    {/* Customer Name */}
                    <td className="py-3.5 px-4 whitespace-nowrap align-middle">
                      <div className="font-bold text-slate-900 text-xs">{cust.name}</div>
                      {cust.notes && (
                        <div className="text-[10px] text-slate-400 mt-0.5 truncate max-w-xs">
                          {cust.notes}
                        </div>
                      )}
                    </td>

                    {/* Phone Number */}
                    <td className="py-3.5 px-4 whitespace-nowrap align-middle font-mono text-slate-700 font-medium">
                      {cust.phone}
                    </td>

                    {/* Registered Date */}
                    <td className="py-3.5 px-4 whitespace-nowrap align-middle text-slate-500">
                      {formatDate(cust.created_at)}
                    </td>

                    {/* Last Purchase & Breakdown */}
                    <td className="py-3.5 px-4 align-middle">
                      {cust.last_purchase ? (
                        <div className="max-w-xs">
                          <div className="text-[11px] font-semibold text-slate-800">
                            {formatCurrency(cust.last_purchase.total_amount)} &bull;{' '}
                            {formatDate(cust.last_purchase.purchased_at)}
                          </div>
                          <div className="text-[10px] text-rose-600 truncate mt-0.5" title={cust.last_purchase.items_summary}>
                            {cust.last_purchase.items_summary}
                          </div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic text-[11px]">No purchases yet</span>
                      )}
                    </td>

                    {/* Total Spend */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-right align-middle font-extrabold text-slate-900">
                      {formatCurrency(cust.total_spent || 0)}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 whitespace-nowrap text-right align-middle">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {/* + Purchase POS shortcut */}
                        <button
                          type="button"
                          onClick={() => handleOpenAddPurchase(cust.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition border border-emerald-200 cursor-pointer"
                          title="Record Purchase for this Customer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>+ Purchase</span>
                        </button>

                        {/* View Details / Dossier */}
                        <button
                          type="button"
                          onClick={() => handleOpenDossier(cust)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition border border-rose-200 cursor-pointer"
                          title="View Customer Dossier"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Dossier</span>
                        </button>

                        {/* Delete Customer */}
                        <button
                          type="button"
                          onClick={() => {
                            setCustomerToDelete(cust);
                            setShowDeleteModal(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Delete Customer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400 text-xs">
                    No customers found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: ADD CUSTOMER MODAL                              */}
      {/* ======================================================== */}
      {showAddCustomerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowAddCustomerModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-rose-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">Add New Customer</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Register salon client. A default customer code &amp; password will be generated.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddCustomerModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCustomer} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Om Bardoliya"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number (10 digits) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="e.g. 7016266727"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Last 6 digits serve as default client login password.
                </span>
              </div>

              {/* Optional Initial Purchase */}
              <div className="p-3.5 rounded-xl bg-rose-50/40 border border-rose-100/80 space-y-3">
                <span className="text-xs font-bold text-rose-800 block">
                  Optional Initial Purchase (Registration Order)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <select
                      value={initialProductId}
                      onChange={(e) => setInitialProductId(e.target.value ? Number(e.target.value) : '')}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:border-rose-500 outline-none transition bg-white"
                    >
                      <option value="">No initial purchase</option>
                      {allProducts.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} (Stock: {p.in_stock})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <input
                      type="number"
                      min="1"
                      value={initialQuantity}
                      onChange={(e) => setInitialQuantity(e.target.value ? Number(e.target.value) : '')}
                      placeholder="Qty"
                      disabled={!initialProductId}
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs font-bold text-center focus:border-rose-500 outline-none transition bg-white disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="e.g. Preferred shades, salon artist, anniversary..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCustomerModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-semibold shadow-md shadow-rose-500/20 transition cursor-pointer"
                >
                  {isPending ? 'Registering...' : 'Register Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: CUSTOMER DOSSIER MODAL                          */}
      {/* ======================================================== */}
      <CustomerDossierModal
        isOpen={showDossierModal}
        onClose={() => setShowDossierModal(false)}
        customer={selectedCustomer}
        purchases={dossierPurchases}
        onAddPurchase={(cid) => {
          setShowDossierModal(false);
          handleOpenAddPurchase(cid);
        }}
      />

      {/* ======================================================== */}
      {/* MODAL 3: POS RECORD PURCHASE MODAL                       */}
      {/* ======================================================== */}
      <RecordPurchaseModal
        isOpen={showPurchaseModal}
        onClose={() => setShowPurchaseModal(false)}
        customers={customers}
        products={allProducts}
        preselectedCustomerId={preselectedCustId}
        onSave={handleSavePurchase}
      />

      {/* ======================================================== */}
      {/* MODAL 4: DELETE CONFIRMATION                             */}
      {/* ======================================================== */}
      {showDeleteModal && customerToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowDeleteModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 mx-auto flex items-center justify-center mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete Customer?</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to delete <span className="font-semibold text-slate-800">{customerToDelete.name}</span> ({customerToDelete.customer_code})? All associated purchase records will also be removed.
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteCustomer}
                disabled={isPending}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer shadow-md shadow-rose-500/20"
              >
                {isPending ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
