import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye, Package, Search, Store } from 'lucide-react';
import { shopApi } from '../api/shopApi';
import { useShop } from '../context/ShopContext';

export default function OrderHistoryPage() {
  const { user, openAuthModal } = useShop();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    shopApi
      .getOrders()
      .then((res) => setOrders(res.orders || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-16 text-center">
        <Package className="mx-auto h-12 w-12 text-[#d62736]" />
        <h1 className="mt-4 font-heading text-2xl font-extrabold text-slate-900">Sign In to View Order History</h1>
        <p className="mt-1 text-sm text-slate-500">Access all your STEM &amp; Robotics kit purchases and receipts.</p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="mt-6 rounded-xl bg-[#d62736] px-6 py-3 text-sm font-bold text-white"
        >
          Login Now
        </button>
      </section>
    );
  }

  const filtered = orders.filter((o) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const itemText = o.items.map((i) => i.name).join(' ').toLowerCase();
    return (
      String(o.id).includes(q) ||
      itemText.includes(q) ||
      String(o.razorpayRef || '').toLowerCase().includes(q)
    );
  });

  const paidOrders = orders.filter((o) => o.paymentStatus === 'Paid');
  const totalSpent = paidOrders.reduce((acc, o) => acc + Number(o.total || 0), 0);

  return (
    <section className="min-h-[75vh] bg-slate-50/70 py-10">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-2.5 font-heading text-2xl font-extrabold text-slate-900">
              <Clock className="h-6 w-6 text-[#d62736]" /> Order History
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Track your STEM &amp; Robotics kit orders, Razorpay references, and itemized receipts.
            </p>
          </div>
          <Link
            to="/listing"
            className="inline-flex items-center gap-2 rounded-xl bg-[#d62736] px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-[#b91c1c]"
          >
            <Store className="h-4 w-4" /> Continue Shopping
          </Link>
        </div>

        {/* Summary KPI Strip */}
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Orders</div>
            <div className="mt-1 font-heading text-2xl font-extrabold text-slate-900">{orders.length}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed Orders</div>
            <div className="mt-1 font-heading text-2xl font-extrabold text-emerald-600">{paidOrders.length}</div>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Spent</div>
            <div className="mt-1 font-heading text-2xl font-extrabold text-slate-900">
              ₹{totalSpent.toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <span className="font-heading text-sm font-bold text-slate-900">Recent Orders</span>
            <div className="relative w-64">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search kit, #ID, ref..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs focus:border-[#d62736] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Order ID</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5">Kits Ordered</th>
                  <th className="px-6 py-3.5">Razorpay Ref</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center text-slate-400">Loading orders...</td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-14 text-center">
                      <div className="font-heading text-base font-bold text-slate-800">No Orders Found</div>
                      <p className="mt-1 text-slate-500">Once you complete a purchase, receipts will appear here.</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-4 font-extrabold text-slate-900">#{order.id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-slate-500">{order.createdAt}</td>
                      <td className="px-6 py-4 max-w-xs">
                        <div className="truncate font-semibold text-slate-800">
                          {order.items.map((i) => `${i.name} (×${i.quantity})`).join(', ') || `Order #${order.id}`}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-mono text-[11px] text-slate-500">
                        {order.razorpayRef || '—'}
                      </td>
                      <td className="px-6 py-4 font-extrabold text-slate-900">
                        ₹{Number(order.total).toLocaleString('en-IN')}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            order.paymentStatus === 'Paid'
                              ? 'bg-emerald-50 text-emerald-700'
                              : order.paymentStatus === 'Failed'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          to={`/order-confirm/${order.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-slate-700 hover:border-[#d62736] hover:text-[#d62736]"
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
