import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { assetUrl, shopApi } from '../api/shopApi';
import { useShop } from '../context/ShopContext';
import CheckoutStepper from '../components/CheckoutStepper';
import CouponBox from '../components/CouponBox';

export default function CheckoutPage() {
  const { user, cart, couponCode, openAuthModal, refreshCart, showToast } = useShop();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    country: 'India',
    zipCode: '',
    orderNotes: '',
  });
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (!user) return;
    shopApi
      .getCheckoutSummary(couponCode)
      .then((res) => {
        if (res.defaultBilling) {
          setForm((prev) => ({ ...prev, ...res.defaultBilling }));
        }
      })
      .catch(() => {});
  }, [user, couponCode]);

  if (!user) {
    return (
      <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <CheckoutStepper step={2} />
        <div className="rounded-3xl border border-slate-200 bg-white py-16 text-center shadow-sm">
          <h1 className="font-heading text-2xl font-extrabold text-slate-900">Sign In to Complete Checkout</h1>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="mt-5 rounded-xl bg-[#d62736] px-6 py-3 text-sm font-bold text-white"
          >
            Login Now
          </button>
        </div>
      </section>
    );
  }

  const updateField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (placing || !cart.items.length) return;
    setPlacing(true);

    try {
      const res = await shopApi.createRazorpayOrder({
        ...form,
        couponCode,
      });

      if (res.freeOrder) {
        await refreshCart('');
        navigate(`/order-confirm/${res.checkoutId}`);
        return;
      }

      if (!window.Razorpay) {
        showToast('Razorpay SDK not loaded. Refresh and try again.', 'error');
        setPlacing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: res.razorpayKey,
        amount: res.amountPaise,
        currency: res.currency || 'INR',
        name: 'ViLab Hardware Shop',
        description: `Order #${res.checkoutId}`,
        order_id: res.razorpayOrderId,
        prefill: res.prefill,
        theme: { color: '#d62736' },
        handler: async (response) => {
          try {
            const verifyRes = await shopApi.verifyPayment({
              checkoutId: res.checkoutId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            await refreshCart('');
            navigate(`/order-confirm/${verifyRes.checkoutId}`);
          } catch (err) {
            showToast(err.message, 'error');
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => setPlacing(false),
        },
      });
      rzp.open();
    } catch (err) {
      showToast(err.message, 'error');
      setPlacing(false);
    }
  };

  return (
    <section className="min-h-[80vh] bg-slate-50/70 py-8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <CheckoutStepper step={2} />

        <form onSubmit={handleSubmit} className="grid items-start gap-7 lg:grid-cols-12">
          {/* Billing & Delivery Details with Notched Floating Labels */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
            <h1 className="font-heading text-xl font-extrabold text-slate-900">
              Billing &amp; Delivery Details
            </h1>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="vs-float-field">
                <input type="text" id="firstName" placeholder=" " required value={form.firstName} onChange={updateField('firstName')} />
                <label htmlFor="firstName" className="vs-float-label">First Name <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field">
                <input type="text" id="lastName" placeholder=" " required value={form.lastName} onChange={updateField('lastName')} />
                <label htmlFor="lastName" className="vs-float-label">Last Name <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field">
                <input type="email" id="email" placeholder=" " required value={form.email} onChange={updateField('email')} />
                <label htmlFor="email" className="vs-float-label">Email <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field">
                <input type="text" id="phone" placeholder=" " required value={form.phone} onChange={updateField('phone')} />
                <label htmlFor="phone" className="vs-float-label">Phone <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field sm:col-span-2">
                <input type="text" id="addressLine1" placeholder=" " required value={form.addressLine1} onChange={updateField('addressLine1')} />
                <label htmlFor="addressLine1" className="vs-float-label">Address Line 1 <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field sm:col-span-2">
                <input type="text" id="addressLine2" placeholder=" " value={form.addressLine2} onChange={updateField('addressLine2')} />
                <label htmlFor="addressLine2" className="vs-float-label">Address Line 2 (optional)</label>
              </div>
              <div className="vs-float-field">
                <input type="text" id="city" placeholder=" " required value={form.city} onChange={updateField('city')} />
                <label htmlFor="city" className="vs-float-label">City <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field">
                <input type="text" id="state" placeholder=" " required value={form.state} onChange={updateField('state')} />
                <label htmlFor="state" className="vs-float-label">State <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field is-select">
                <select id="country" required value={form.country} onChange={updateField('country')}>
                  <option value="India">India</option>
                  <option value="USA">USA</option>
                  <option value="UK">UK</option>
                  <option value="Australia">Australia</option>
                </select>
                <label htmlFor="country" className="vs-float-label">Country <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field">
                <input type="text" id="zipCode" placeholder=" " required value={form.zipCode} onChange={updateField('zipCode')} />
                <label htmlFor="zipCode" className="vs-float-label">Zip / Postal Code <span className="text-[#d62736]">*</span></label>
              </div>
              <div className="vs-float-field vs-float-textarea sm:col-span-2">
                <textarea id="orderNotes" rows={3} placeholder=" " value={form.orderNotes} onChange={updateField('orderNotes')} />
                <label htmlFor="orderNotes" className="vs-float-label">Order Note / Delivery Instructions (optional)</label>
              </div>
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-heading text-lg font-extrabold text-slate-900">Your Order</h2>

              <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item.cartId} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={assetUrl(item.image)}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                        }}
                        className="h-12 w-12 shrink-0 rounded-lg bg-white object-contain p-1"
                      />
                      <div className="min-w-0">
                        <div className="truncate font-bold text-slate-900">{item.name}</div>
                        <div className="text-slate-500">Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <strong className="shrink-0 text-slate-900">₹{Number(item.lineTotal).toLocaleString('en-IN')}</strong>
                  </div>
                ))}
              </div>

              <CouponBox />

              <div className="space-y-2 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <strong className="text-slate-900">₹{Number(cart.subtotal).toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Discount</span>
                  <strong className="text-emerald-600">-₹{Number(cart.discount).toLocaleString('en-IN')}</strong>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <strong className="text-emerald-600">
                    {cart.shippingAmount > 0 ? `₹${Number(cart.shippingAmount).toLocaleString('en-IN')}` : 'Free'}
                  </strong>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-slate-900">
                  <span>Total Payable</span>
                  <span className="text-[#d62736]">₹{Number(cart.total).toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={placing || !cart.items.length}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d62736] py-3.5 text-sm font-bold text-white shadow-md shadow-red-200 transition hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {placing ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" />
                    <span>Processing Payment...</span>
                  </>
                ) : (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>Place Order ₹{Number(cart.total).toLocaleString('en-IN')}</span>
                  </>
                )}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Encrypted Razorpay Gateway
              </p>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
