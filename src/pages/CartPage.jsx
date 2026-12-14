import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, FileText, Minus, Plus, ShieldCheck, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { assetUrl } from '../api/shopApi';
import { useShop } from '../context/ShopContext';
import CheckoutStepper from '../components/CheckoutStepper';
import CouponBox from '../components/CouponBox';

export default function CartPage() {
  const { user, cart, openAuthModal, updateCartQuantity, removeCartItem, clearCart } = useShop();

  if (!user) {
    return (
      <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6">
        <CheckoutStepper step={1} />
        <div className="rounded-3xl border border-slate-200 bg-white py-16 text-center shadow-sm">
          <ShoppingBag className="mx-auto h-12 w-12 text-[#d62736]" />
          <h1 className="mt-4 font-heading text-2xl font-extrabold text-slate-900">Sign In to View Your Cart</h1>
          <p className="mt-1 text-sm text-slate-500">Save STEM kits to your account and apply promo codes cleanly.</p>
          <button
            type="button"
            onClick={() => openAuthModal('login')}
            className="mt-6 rounded-xl bg-[#d62736] px-6 py-3 text-sm font-bold text-white hover:bg-[#b91c1c]"
          >
            Login / Register
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[75vh] bg-slate-50/70 py-8">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        <CheckoutStepper step={1} />

        <div className="grid items-start gap-7 lg:grid-cols-12">
          {/* Left Items List */}
          <div className="lg:col-span-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h1 className="font-heading text-2xl font-extrabold text-slate-900">Your Cart</h1>
                <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#d62736]">
                  {cart.cartCount} {cart.cartCount === 1 ? 'Kit' : 'Kits'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <Link to="/listing" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#d62736]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Continue Shopping
                </Link>
                {cart.items.length > 0 && (
                  <button
                    type="button"
                    onClick={clearCart}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-bold text-[#d62736] hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Empty Cart
                  </button>
                )}
              </div>
            </div>

            {cart.items.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white py-16 text-center shadow-sm">
                <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
                <h2 className="mt-3 font-heading text-lg font-bold text-slate-900">Your Cart Is Empty</h2>
                <p className="mt-1 text-xs text-slate-500">Explore our DIY STEM &amp; Robotics kits to start building.</p>
                <Link
                  to="/listing"
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#d62736] px-6 py-3 text-xs font-bold text-white"
                >
                  Browse Hardware Kits <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.items.map((item) => (
                  <div
                    key={item.cartId}
                    className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <Link
                        to={`/store/${item.sku}`}
                        className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 p-1.5"
                      >
                        <img
                          src={assetUrl(item.image)}
                          alt={item.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                          }}
                          className="max-h-full w-auto object-contain"
                        />
                      </Link>
                      <div className="min-w-0">
                        <Link
                          to={`/store/${item.sku}`}
                          className="line-clamp-2 font-heading text-sm font-bold text-slate-900 hover:text-[#d62736]"
                        >
                          {item.name}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-slate-900">
                            Unit Price: ₹{Number(item.offerPrice).toLocaleString('en-IN')}
                          </span>
                          {item.originalPrice > item.offerPrice && (
                            <>
                              <span className="text-slate-400 line-through">
                                ₹{Number(item.originalPrice).toLocaleString('en-IN')}
                              </span>
                              <span className="font-bold text-emerald-600">
                                Save ₹{Number(item.originalPrice - item.offerPrice).toLocaleString('en-IN')}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="mt-2.5 inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartId, Math.max(1, item.quantity - 1))}
                            className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-slate-900"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-extrabold">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartId, item.quantity + 1)}
                            className="flex h-8 w-8 items-center justify-center text-slate-600 hover:text-slate-900"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <button
                        type="button"
                        onClick={() => removeCartItem(item.cartId)}
                        aria-label="Remove item"
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-[#d62736]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <div className="text-base font-extrabold text-slate-900">
                        ₹{Number(item.lineTotal).toLocaleString('en-IN')}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="font-heading text-lg font-extrabold text-slate-900">Order Summary</h2>

              <div className="mt-4 flex justify-between text-sm text-slate-600">
                <span>Subtotal</span>
                <strong className="text-slate-900">₹{Number(cart.subtotal).toLocaleString('en-IN')}</strong>
              </div>

              <CouponBox />

              <div className="flex justify-between text-sm text-slate-600">
                <span>Discount</span>
                <strong className="text-emerald-600">-₹{Number(cart.discount).toLocaleString('en-IN')}</strong>
              </div>

              <div className="mt-2 flex justify-between text-sm text-slate-600">
                <span>Shipping</span>
                <strong className="text-emerald-600">
                  {cart.shippingAmount > 0 ? `₹${Number(cart.shippingAmount).toLocaleString('en-IN')}` : 'Free Shipping'}
                </strong>
              </div>

              <div className="mt-4 flex justify-between border-t border-slate-100 pt-4 text-base font-extrabold text-slate-900">
                <span>Total</span>
                <span>₹{Number(cart.total).toLocaleString('en-IN')}</span>
              </div>

              <Link
                to={cart.items.length ? '/checkout' : '#'}
                className={`mt-5 flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition ${
                  cart.items.length
                    ? 'bg-[#d62736] shadow-md shadow-red-200 hover:bg-[#b91c1c]'
                    : 'pointer-events-none bg-slate-300'
                }`}
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
                <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600" /> 100% Secure Razorpay Checkout</div>
                <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-emerald-600" /> Fast Pan-India Tracked Dispatch</div>
                <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-emerald-600" /> GST Invoice Available for Schools</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
