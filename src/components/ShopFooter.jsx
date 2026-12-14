import { Link } from 'react-router-dom';
import { assetUrl } from '../api/shopApi';

export default function ShopFooter() {
  const stats = [
    '200+ INNOVATION LABS',
    '15+ STATES COVERED',
    '98% SATISFACTION RATE',
    '500+ SCHOOLS IMPACTED',
    '50,000+ STUDENTS TRAINED',
  ];

  return (
    <footer className="mt-16 bg-slate-950 text-slate-300">
      {/* Signature ViLab Stats Ticker Strip */}
      <div className="border-y border-slate-800 bg-slate-900/90 py-3">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 text-xs font-bold tracking-wider text-slate-200">
          {stats.map((s) => (
            <span key={s} className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d62736]" />
              <span>{s}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4 sm:px-6">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-white">
            <img
              src={assetUrl('assets/images/naivologo.png')}
              alt="ViLab"
              className="h-8 w-auto object-contain brightness-0 invert"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span className="font-heading text-xl font-extrabold">
              vi<span className="text-[#d62736]">Lab</span> Shop
            </span>
          </Link>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Hands-on STEM, Robotics, IoT, and Electronics DIY hardware kits crafted for students, schools, and makerspaces across India.
          </p>
        </div>

        <div>
          <h4 className="mb-3 font-heading text-sm font-bold text-white">Shop Categories</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/listing" className="hover:text-white">All Hardware Kits</Link></li>
            <li><Link to="/listing?category=robotics" className="hover:text-white">Robotics Kits</Link></li>
            <li><Link to="/listing?category=electronics" className="hover:text-white">Electronics &amp; Boards</Link></li>
            <li><Link to="/listing?category=sensors" className="hover:text-white">Sensors &amp; Modules</Link></li>
            <li><Link to="/listing?category=motors" className="hover:text-white">Motors &amp; Wheels</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-heading text-sm font-bold text-white">Customer Support</h4>
          <ul className="space-y-2 text-xs">
            <li><Link to="/cart" className="hover:text-white">Shopping Cart</Link></li>
            <li><Link to="/orders" className="hover:text-white">Order History</Link></li>
            <li><Link to="/listing?sort=discount" className="hover:text-white">Top STEM Deals</Link></li>
            <li><Link to="/contact" className="hover:text-white">Bulk Lab &amp; School Enquiry</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-heading text-sm font-bold text-white">Pan-India Dispatch</h4>
          <p className="text-xs leading-relaxed text-slate-400">
            Tested components with step-by-step circuit guides and secure Razorpay checkout.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-emerald-400">
              100% Secure Razorpay
            </span>
            <span className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-sky-400">
              GST Invoice Ready
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-900 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} ViLab STEM Hardware Shop. All rights reserved.
      </div>
    </footer>
  );
}
