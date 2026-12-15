import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, LogOut, Package, Search, ShoppingCart, UserCheck } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { assetUrl, AUTH_BACKEND_URL } from '../api/shopApi';

export default function ShopHeader() {
  const { user, cart, categoriesMenu, openAuthModal, logout } = useShop();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [megaOpen, setMegaOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [activeCatSlug, setActiveCatSlug] = useState('all');
  const [logoError, setLogoError] = useState(false);
  const navigate = useNavigate();

  const megaRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    setQuery(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/listing?search=${encodeURIComponent(trimmed)}` : '/listing');
  };

  const activeCategory =
    categoriesMenu.find((c) => c.slug === activeCatSlug) || categoriesMenu[0];

  const initials = (user?.name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <header className="sticky top-0 z-50 border-b-2 border-slate-100 bg-white shadow-sm">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:py-4">
        {/* Left: Logo + Category Mega Menu */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link to="/" className="flex shrink-0 items-center">
            {!logoError ? (
              <img
                src={assetUrl('assets/images/naivologo.png')}
                alt="ViLab"
                className="h-auto w-[80px] object-contain"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="font-heading text-2xl font-extrabold tracking-tight text-slate-900">
                vi<span className="text-[#d62736]">Lab</span>
              </span>
            )}
          </Link>

          <div
            className="relative"
            ref={megaRef}
            onMouseEnter={() => {
              if (window.innerWidth >= 1024) setMegaOpen(true);
            }}
            onMouseLeave={() => {
              if (window.innerWidth >= 1024) setMegaOpen(false);
            }}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              aria-expanded={megaOpen}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[15px] font-semibold text-[#111827] transition hover:bg-[#f3f4f6]"
            >
              <span>Category</span>
              <i
                className={`fa-solid fa-caret-down text-[12px] text-[#111827] transition-transform ${
                  megaOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {megaOpen && (
              <div className="fixed left-4 right-4 top-[68px] z-50 mx-auto max-w-[1060px] pt-[10px] lg:absolute lg:left-0 lg:right-auto lg:top-full lg:w-[1060px] lg:max-w-[calc(100vw-40px)]">
                <div className="min-h-[460px] overflow-hidden rounded-[22px] border border-[#e5e7eb] bg-white shadow-[0_26px_65px_rgba(15,23,42,0.18)]">
                  <div className="grid min-h-[460px] lg:grid-cols-12">
                    {/* Left Column: Shop Categories */}
                    <div className="flex flex-col border-b border-[#e5e7eb] bg-[#f8fafc] p-5 lg:col-span-4 lg:border-b-0 lg:border-r lg:p-6">
                      <div className="px-3 pb-3 pt-1 text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#94a3b8]">
                        Shop Categories
                      </div>
                      <div className="flex flex-col gap-2">
                        {categoriesMenu.map((cat) => {
                          const active = cat.slug === (activeCategory?.slug || '');
                          return (
                            <Link
                              key={cat.slug}
                              to={cat.url}
                              onMouseEnter={() => setActiveCatSlug(cat.slug)}
                              onClick={() => setMegaOpen(false)}
                              className={`flex w-full items-center justify-between rounded-xl px-3.5 py-[11px] text-left text-[15.5px] font-bold transition-all ${
                                active
                                  ? 'bg-white text-[#dc2626] shadow-[0_2px_10px_rgba(15,23,42,0.06)]'
                                  : 'text-[#334155] hover:bg-white/70 hover:text-[#dc2626]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <span className="inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-lg bg-[#fee2e2] text-[14px] text-[#dc2626]">
                                  <i className={cat.icon} />
                                </span>
                                <span className="truncate">{cat.label}</span>
                              </span>
                              <span className="inline-flex shrink-0 items-center gap-2">
                                <span className="text-[12.5px] font-bold text-[#94a3b8]">
                                  {cat.count}
                                </span>
                                <i className="fa-solid fa-chevron-right text-[11px] opacity-55" />
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right Column: Dynamic Category Kit Previews */}
                    <div className="flex flex-col justify-between bg-white p-5 lg:col-span-8 lg:p-7">
                      <div>
                        <div className="mb-5 flex items-center justify-between border-b border-slate-200 pb-3">
                          <div>
                            <div className="text-[20px] font-bold text-slate-900">
                              {activeCategory?.label || 'All Kits'}
                            </div>
                            <div className="mt-1 text-[13.5px] text-slate-500">
                              {activeCategory?.subtitle ||
                                'Explore our full hardware & robotics catalog'}
                            </div>
                          </div>
                          <Link
                            to={activeCategory?.url || '/listing'}
                            onClick={() => setMegaOpen(false)}
                            className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#fef2f2] px-3.5 py-2 text-[13.5px] font-bold text-[#dc2626] transition hover:bg-red-100"
                          >
                            <span>View All</span>
                            <i className="fa-solid fa-arrow-right text-[12px]" />
                          </Link>
                        </div>

                        {(activeCategory?.previewKits || []).length > 0 ? (
                          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            {activeCategory.previewKits.slice(0, 6).map((kit) => (
                              <Link
                                key={kit.id}
                                to={`/store/${kit.sku}`}
                                onClick={() => setMegaOpen(false)}
                                className="flex min-h-[98px] w-full items-center gap-3 overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white p-3 transition-all hover:border-[#fca5a5] hover:bg-[#fffafa]"
                              >
                                <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl bg-[#f8fafc] p-1.5">
                                  <img
                                    src={assetUrl(kit.primaryImage)}
                                    alt={kit.name}
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = assetUrl(
                                        '/assets/images/carousel-image-1.jpg'
                                      );
                                    }}
                                    className="h-full w-full object-contain"
                                  />
                                </div>
                                <div className="min-w-0 flex-1 overflow-hidden">
                                  <div className="truncate text-[14.5px] font-bold leading-[1.35] text-slate-900">
                                    {kit.name}
                                  </div>
                                  <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-[15.5px] font-bold text-[#dc2626]">
                                      ₹{Number(kit.price).toLocaleString('en-IN')}
                                    </span>
                                    {kit.compareAtPrice > kit.price && (
                                      <span className="text-[12.5px] text-slate-400 line-through">
                                        ₹{Number(kit.compareAtPrice).toLocaleString('en-IN')}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <div className="py-12 text-center text-[14.5px] text-slate-500">
                            No kits listed in this category yet.
                          </div>
                        )}
                      </div>

                      {/* Bottom Quick Links Strip */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
                        <div className="flex flex-wrap items-center gap-2 text-[14.5px]">
                          <span className="text-[14.5px] font-bold text-slate-500">
                            Skill Level:
                          </span>
                          {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                            <Link
                              key={lvl}
                              to={`/listing?skill_level=${lvl}`}
                              onClick={() => setMegaOpen(false)}
                              className="rounded-full bg-[#f1f5f9] px-[15px] py-[7px] text-[13.5px] font-bold text-[#334155] transition hover:bg-red-50 hover:text-[#dc2626]"
                            >
                              {lvl}
                            </Link>
                          ))}
                        </div>
                        <Link
                          to="/contact"
                          onClick={() => setMegaOpen(false)}
                          className="whitespace-nowrap text-[14.5px] font-bold text-[#0f172a] transition hover:text-[#dc2626]"
                        >
                          <i className="fa-solid fa-headset mr-1 text-[#dc2626]" /> Bulk School
                          Enquiry →
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Search Input */}
        <form
          onSubmit={handleSearch}
          className="mx-4 hidden max-w-[600px] flex-1 items-center rounded-2xl border border-[#dee2e6] bg-white py-1.5 pl-4 pr-2 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition focus-within:border-[#d62736] focus-within:ring-2 focus-within:ring-red-100 lg:flex"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find Curated Kits & Components"
            className="w-full bg-transparent text-[14px] text-[#333] placeholder-[#999] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search kits"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#d62736] text-white transition hover:bg-[#b91c1c]"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Right Actions: Course + Cart (when > 0) + Login/Profile */}
        <div className="flex items-center gap-3">
          <a
            href={`${AUTH_BACKEND_URL}/all-courses`}
            className="hidden items-center gap-2 rounded-xl border border-[#282a31] px-4 py-2 text-[13px] font-semibold text-black transition hover:border-[#d62736] hover:text-[#d62736] sm:inline-flex"
          >
            <i className="fa-solid fa-graduation-cap" />
            <span>Course</span>
          </a>

          {cart.cartCount > 0 && (
            <Link
              to="/cart"
              aria-label="Shopping Cart"
              title="View Cart"
              className="relative inline-flex h-[38px] min-w-[40px] items-center justify-center rounded-xl border border-slate-200 bg-[#f8fafc] px-2 text-slate-900 transition hover:border-red-200 hover:text-[#dc2626]"
            >
              <i className="fa-solid fa-cart-shopping text-[15px]" />
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#dc2626] px-1.5 text-[10px] font-bold text-white shadow">
                {cart.cartCount}
              </span>
            </Link>
          )}

          {user ? (
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                className="inline-flex items-center gap-2 bg-transparent p-0"
                aria-label="Account menu"
              >
                <span
                  className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-full text-[15px] font-bold text-white shadow-sm"
                  style={{
                    background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                  }}
                >
                  {initials}
                </span>
                <span className="hidden max-w-[110px] truncate text-[13.5px] font-semibold text-slate-900 xl:inline">
                  {user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-[calc(100%+12px)] z-50 w-[255px] overflow-hidden rounded-2xl border border-[#e5e7eb] bg-white p-3.5 shadow-[0_20px_45px_rgba(15,23,42,0.14)]">
                  <div className="mb-2 flex items-center gap-3 border-b border-slate-200 pb-3">
                    <span
                      className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full text-[16px] font-bold text-white"
                      style={{
                        background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                      }}
                    >
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-bold text-slate-900">
                        {user.name}
                      </div>
                      <div className="mt-0.5 inline-flex items-center gap-1 rounded bg-[#e0f2fe] px-1.5 py-0.5 text-[11px] font-bold text-[#0284c7]">
                        <UserCheck className="h-3 w-3" /> {user.userType}
                      </div>
                    </div>
                  </div>
                  <div className="mb-2 flex flex-col gap-1 text-[13.5px] font-semibold text-slate-800">
                    <Link
                      to="/cart"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-[#f8fafc]"
                    >
                      <ShoppingCart className="h-4 w-4 text-[#dc2626]" /> My Cart ({cart.cartCount})
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-2.5 py-2 hover:bg-[#f8fafc]"
                    >
                      <Package className="h-4 w-4 text-[#dc2626]" /> Order History
                    </Link>
                  </div>
                  <div className="border-t border-slate-200 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#fef2f2] py-2 text-[13px] font-bold text-[#dc2626] transition hover:bg-red-100"
                    >
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#dc2626] px-4 py-2 text-[14.5px] font-bold text-white shadow-[0_6px_16px_rgba(220,38,38,0.22)] transition hover:bg-[#b91c1c]"
            >
              <i className="fa-solid fa-right-to-bracket" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Search Strip */}
      <div className="border-t border-slate-100 px-4 py-2 lg:hidden">
        <form
          onSubmit={handleSearch}
          className="flex items-center rounded-2xl border border-[#dee2e6] bg-white py-1 pl-3.5 pr-1.5"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find Curated Kits & Components"
            className="w-full bg-transparent text-xs text-[#333] placeholder-[#999] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search kits"
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#d62736] text-white"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </header>
  );
}
