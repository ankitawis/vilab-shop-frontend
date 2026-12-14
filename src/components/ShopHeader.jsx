import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  ChevronRight,
  GraduationCap,
  LogIn,
  LogOut,
  Package,
  Search,
  ShoppingCart,
  Store,
  UserCheck,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { assetUrl } from '../api/shopApi';

export default function ShopHeader() {
  const { user, cart, categoriesMenu, openAuthModal, logout } = useShop();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('search') || '');
  const [megaOpen, setMegaOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [activeCatSlug, setActiveCatSlug] = useState('robotics');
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
    categoriesMenu.find((c) => c.slug === activeCatSlug) ||
    categoriesMenu.find((c) => c.slug !== 'all') ||
    categoriesMenu[0];

  const initials = (user?.name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Left: Logo + Category Mega Menu */}
        <div className="flex items-center gap-3 sm:gap-5">
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <img
              src={assetUrl('assets/images/naivologo.png')}
              alt="ViLab"
              className="h-9 w-auto object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <span className="font-heading text-xl font-extrabold tracking-tight text-slate-900">
              vi<span className="text-[#d62736]">Lab</span>
            </span>
          </Link>

          <div className="relative" ref={megaRef}>
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-red-50 hover:text-[#d62736]"
            >
              <span>Category</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${megaOpen ? 'rotate-180 text-[#d62736]' : ''}`}
              />
            </button>

            {megaOpen && (
              <div className="fixed left-4 right-4 top-[64px] z-50 mx-auto max-w-[920px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl md:absolute md:left-0 md:right-auto md:top-[calc(100%+12px)] md:w-[820px]">
                <div className="grid md:grid-cols-12">
                  {/* Left Sidebar: Categories */}
                  <div className="border-b border-slate-100 bg-slate-50/70 p-4 md:col-span-4 md:border-b-0 md:border-r">
                    <div className="mb-2.5 px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Shop Categories
                    </div>
                    <div className="space-y-1">
                      {categoriesMenu.map((cat) => {
                        const active = cat.slug === (activeCategory?.slug || '');
                        return (
                          <button
                            key={cat.slug}
                            type="button"
                            onMouseEnter={() => setActiveCatSlug(cat.slug)}
                            onClick={() => {
                              setMegaOpen(false);
                              navigate(cat.slug === 'all' ? '/listing' : `/listing?category=${cat.slug}`);
                            }}
                            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                              active
                                ? 'bg-white text-[#d62736] shadow-sm'
                                : 'text-slate-700 hover:bg-white/70 hover:text-slate-900'
                            }`}
                          >
                            <span className="flex items-center gap-2.5">
                              <img
                                src={assetUrl(cat.image)}
                                alt={cat.label}
                                className="h-6 w-6 rounded-full object-cover border border-slate-200"
                              />
                              <span>{cat.label}</span>
                            </span>
                            <span className="flex items-center gap-1 text-xs text-slate-400">
                              <span>{cat.count}</span>
                              <ChevronRight className="h-3.5 w-3.5" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Panel: 6 Preview Kits + Skill Level Filter */}
                  <div className="flex flex-col justify-between p-5 md:col-span-8">
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <div>
                          <h4 className="font-heading text-base font-bold text-slate-900">
                            {activeCategory?.label || 'Featured Kits'}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {activeCategory?.subtitle || 'Curated STEM hardware bundles'}
                          </p>
                        </div>
                        <Link
                          to={
                            !activeCategory || activeCategory.slug === 'all'
                              ? '/listing'
                              : `/listing?category=${activeCategory.slug}`
                          }
                          onClick={() => setMegaOpen(false)}
                          className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-[#d62736] hover:bg-red-100"
                        >
                          View All →
                        </Link>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {(activeCategory?.previewKits || []).slice(0, 6).map((kit) => (
                          <Link
                            key={kit.id}
                            to={`/store/${kit.sku}`}
                            onClick={() => setMegaOpen(false)}
                            className="flex items-center gap-3 rounded-xl border border-slate-100 p-2 transition hover:border-red-200 hover:bg-red-50/40"
                          >
                            <img
                              src={assetUrl(kit.primaryImage)}
                              alt={kit.name}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                              }}
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-100 bg-white object-contain p-0.5"
                            />
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-slate-800">{kit.name}</div>
                              <div className="mt-0.5 flex items-center gap-1.5 text-xs">
                                <span className="font-bold text-[#d62736]">
                                  ₹{Number(kit.price).toLocaleString('en-IN')}
                                </span>
                                {kit.compareAtPrice > kit.price && (
                                  <span className="text-[11px] text-slate-400 line-through">
                                    ₹{Number(kit.compareAtPrice).toLocaleString('en-IN')}
                                  </span>
                                )}
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-500">Skill Level:</span>
                        {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                          <Link
                            key={lvl}
                            to={`/listing?skill_level=${lvl}`}
                            onClick={() => setMegaOpen(false)}
                            className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-red-50 hover:text-[#d62736]"
                          >
                            {lvl}
                          </Link>
                        ))}
                      </div>
                      <Link
                        to="/contact"
                        onClick={() => setMegaOpen(false)}
                        className="text-xs font-bold text-[#d62736] hover:underline"
                      >
                        Bulk School Enquiry →
                      </Link>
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
          className="hidden flex-1 max-w-md items-center rounded-full border border-slate-200 bg-slate-50/70 pl-4 pr-1.5 py-1 transition focus-within:border-[#d62736] focus-within:bg-white focus-within:ring-2 focus-within:ring-red-100 lg:flex"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find Curated Kits & Components"
            className="w-full bg-transparent text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Search kits"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d62736] text-white transition hover:bg-[#b91c1c]"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/listing"
            className="hidden items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 sm:inline-flex"
          >
            <GraduationCap className="h-4 w-4 text-slate-600" />
            <span>All Kits</span>
          </Link>

          <Link
            to="/"
            className="hidden items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100 md:inline-flex"
          >
            <Store className="h-4 w-4 text-[#d62736]" />
            <span>Shop</span>
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping Cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-red-200 hover:text-[#d62736]"
          >
            <ShoppingCart className="h-4 w-4" />
            {cart.cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#d62736] px-1 text-[11px] font-bold text-white shadow">
                {cart.cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="relative" ref={accountRef}>
              <button
                type="button"
                onClick={() => setAccountOpen((o) => !o)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 transition hover:border-red-200"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#d62736] text-xs font-bold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[110px] truncate text-xs font-bold text-slate-800 sm:inline">
                  {user.name}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                  <div className="border-b border-slate-100 bg-slate-50 p-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#d62736] text-xs font-bold text-white">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-slate-900">{user.name}</div>
                        <div className="inline-flex items-center gap-1 rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-sky-700">
                          <UserCheck className="h-3 w-3" /> {user.userType}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-2 text-xs font-semibold text-slate-700">
                    <Link
                      to="/cart"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-slate-50"
                    >
                      <ShoppingCart className="h-4 w-4 text-slate-500" /> My Cart ({cart.cartCount})
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-slate-50"
                    >
                      <Package className="h-4 w-4 text-slate-500" /> Order History
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                      }}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl bg-red-50 px-3 py-2.5 text-left text-[#d62736] hover:bg-red-100"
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#d62736] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#b91c1c]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Search Strip */}
      <div className="border-t border-slate-100 px-4 py-2 lg:hidden">
        <form
          onSubmit={handleSearch}
          className="flex items-center rounded-full border border-slate-200 bg-slate-50 pl-3.5 pr-1 py-1"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find Curated Kits & Components"
            className="w-full bg-transparent text-xs text-slate-800 focus:outline-none"
          />
          <button
            type="submit"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d62736] text-white"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </header>
  );
}
