import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Calendar, Check, CheckCircle2, Clock, CreditCard, Hash, MapPin, Truck } from 'lucide-react';
import { assetUrl, shopApi } from '../api/shopApi';
import CheckoutStepper from '../components/CheckoutStepper';

export default function OrderConfirmPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = orderId
      ? shopApi.getOrderDetail(orderId).then((r) => r.order)
      : shopApi.getOrders().then((r) => r.orders?.[0] || null);

    load
      .then((res) => setOrder(res))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [orderId]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-6">
        <div className="h-52 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-slate-900">Order Receipt Not Found</h1>
        <Link to="/orders" className="mt-5 inline-block rounded-xl bg-[#d62736] px-6 py-3 text-sm font-bold text-white">
          Go to Order History
        </Link>
      </div>
    );
  }

  const fullAddress = [order.addressLine1, order.addressLine2, order.city, order.state, order.zipCode, order.country]
    .filter(Boolean)
    .join(', ');

  return (
    <section className="min-h-[80vh] bg-slate-50/70 py-8">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <CheckoutStepper step={3} />

        {/* Celebratory Confirm Hero */}
        <div className="mb-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50">
                <Check className="h-8 w-8 stroke-[3]" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Order Confirmed
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                    Order #{order.id}
                  </span>
                </div>
                <h1 className="mt-2 font-heading text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  <span className="text-[#d62736]">Thank you</span>, {order.customerName}!
                </h1>
                <p className="mt-1 max-w-xl text-sm text-slate-500">
                  Your order is confirmed and will be processed within 24 working hours. Confirmation sent to{' '}
                  <strong className="text-slate-700">{order.email}</strong>.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/listing"
                className="inline-flex items-center gap-2 rounded-xl bg-[#d62736] px-5 py-3 text-xs font-bold text-white shadow hover:bg-[#b91c1c]"
              >
                Continue Shopping <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/orders"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <Clock className="h-3.5 w-3.5" /> Order History
              </Link>
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="font-heading text-lg font-extrabold text-slate-900">Order Summary</h2>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                {order.paymentStatus}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-4 rounded-2xl bg-slate-50 p-4 text-xs">
              <div>
                <div className="flex items-center gap-1 text-slate-400"><Calendar className="h-3.5 w-3.5" /> Order Date</div>
                <div className="mt-1 font-bold text-slate-900">{order.createdAt}</div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-slate-400"><Hash className="h-3.5 w-3.5" /> Order No.</div>
                <div className="mt-1 font-bold text-slate-900">#{order.id}</div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-slate-400"><CreditCard className="h-3.5 w-3.5" /> Payment</div>
                <div className="mt-1 font-bold text-slate-900">{order.gateway}</div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 p-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={assetUrl(item.image)}
                      alt={item.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                      }}
                      className="h-14 w-14 rounded-lg bg-slate-50 object-contain p-1"
                    />
                    <div className="min-w-0">
                      <Link to={`/store/${item.sku}`} className="font-bold text-slate-900 hover:text-[#d62736]">
                        {item.name}
                      </Link>
                      <div className="text-slate-500">Qty: {item.quantity} × ₹{Number(item.price).toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                  <strong className="text-slate-900">₹{Number(item.lineTotal).toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <strong>₹{Number(order.subtotal).toLocaleString('en-IN')}</strong>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600">
                  <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <strong>-₹{Number(order.discount).toLocaleString('en-IN')}</strong>
                </div>
              )}
              <div className="flex justify-between text-slate-900 text-base font-extrabold pt-2 border-t border-slate-100">
                <span>Total Paid</span>
                <span className="text-[#d62736]">₹{Number(order.total).toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-slate-900">
                <MapPin className="h-5 w-5 text-[#d62736]" /> Delivery Details
              </h2>
              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <div><strong className="text-slate-900">Recipient:</strong> {order.customerName}</div>
                <div><strong className="text-slate-900">Phone:</strong> {order.phone}</div>
                <div><strong className="text-slate-900">Address:</strong> {fullAddress}</div>
                {order.razorpayRef && (
                  <div><strong className="text-slate-900">Reference:</strong> <code className="text-[11px]">{order.razorpayRef}</code></div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="flex items-center gap-2 font-heading text-lg font-extrabold text-slate-900">
                <Truck className="h-5 w-5 text-[#d62736]" /> Dispatch Timeline
              </h2>
              <ul className="mt-4 space-y-3 text-xs">
                <li className="flex items-center gap-2.5 font-bold text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" /> Payment Received &amp; Confirmed
                </li>
                <li className="flex items-center gap-2.5 font-semibold text-slate-700">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Hardware QA &amp; Packing (Within 24h)
                </li>
                <li className="flex items-center gap-2.5 text-slate-500">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" /> Tracked Pan-India Courier Dispatch
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
