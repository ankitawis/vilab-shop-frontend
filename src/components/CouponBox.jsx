import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { useShop } from '../context/ShopContext';

export default function CouponBox() {
  const { cart, applyCoupon, removeCoupon } = useShop();
  const [input, setInput] = useState('');
  const [applying, setApplying] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || applying) return;
    setApplying(true);
    const ok = await applyCoupon(input);
    setApplying(false);
    if (ok) setInput('');
  };

  return (
    <div className="my-4 rounded-xl border border-dashed border-red-200 bg-red-50/40 p-3.5">
      <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#d62736]">
        <Tag className="h-3.5 w-3.5" />
        <span>Have a Promo Code?</span>
      </div>

      {cart.coupon ? (
        <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
          <span>
            Applied: <code className="font-mono">{cart.coupon.code}</code> (-₹
            {Number(cart.discount).toLocaleString('en-IN')})
          </span>
          <button
            type="button"
            onClick={removeCoupon}
            aria-label="Remove coupon"
            className="rounded-full p-1 hover:bg-emerald-200/60"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter coupon code"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-[#d62736] focus:outline-none"
          />
          <button
            type="submit"
            disabled={applying}
            className="shrink-0 rounded-lg bg-[#171e2c] px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
          >
            {applying ? '...' : 'Apply'}
          </button>
        </form>
      )}
    </div>
  );
}
