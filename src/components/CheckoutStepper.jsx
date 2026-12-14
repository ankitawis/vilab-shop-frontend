import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CheckoutStepper({ step = 1 }) {
  const steps = [
    { num: 1, title: 'Shopping Cart', subtitle: 'Review kits & qty', to: '/cart' },
    { num: 2, title: 'Shipping & Checkout', subtitle: 'Address & payment', to: '/checkout' },
    { num: 3, title: 'Confirmation', subtitle: 'Receipt & dispatch', to: null },
  ];

  return (
    <div className="mb-8 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:px-8 sm:py-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {steps.map((s) => {
          const isDone = step > s.num;
          const isCurrent = step === s.num;

          const content = (
            <div className="flex items-center gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
                  isDone
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-[#d62736] text-white shadow-md shadow-red-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : s.num}
              </span>
              <div className="min-w-0">
                <div
                  className={`truncate text-sm font-bold ${
                    isCurrent || isDone ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {s.title}
                </div>
                <div className="truncate text-[11px] text-slate-400">{s.subtitle}</div>
              </div>
            </div>
          );

          return (
            <div key={s.num} className="flex items-center justify-between">
              {s.to && (isDone || isCurrent) ? (
                <Link to={s.to} className="hover:opacity-90">
                  {content}
                </Link>
              ) : (
                content
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
