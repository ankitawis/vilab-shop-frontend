import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ChevronDown, IndianRupee, RotateCcw, Signal, Sliders, X } from 'lucide-react';
import { shopApi } from '../api/shopApi';
import KitCard from '../components/KitCard';

const CATEGORY_OPTIONS = ['robotics', 'electronics', 'motors', 'sensors', 'wheels'];
const SKILL_OPTIONS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

export default function ListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ currentPage: 1, lastPage: 1, total: 0, hasMore: false });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [skillPopover, setSkillPopover] = useState(false);
  const [pricePopover, setPricePopover] = useState(false);

  const search = searchParams.get('search') || '';
  const selectedCategory = searchParams.get('category') || '';
  const selectedSkill = searchParams.get('skill_level') || '';
  const sort = searchParams.get('sort') || 'popular';
  const minPrice = searchParams.get('min_price') || '';
  const maxPrice = searchParams.get('max_price') || '';
  const inStock = searchParams.get('in_stock') === '1';

  const sentinelRef = useRef(null);
  const toolbarRef = useRef(null);

  useEffect(() => {
    const onDocClick = (e) => {
      if (toolbarRef.current && !toolbarRef.current.contains(e.target)) {
        setSkillPopover(false);
        setPricePopover(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const fetchPage = useCallback(
    async (pageNum, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);

      try {
        const res = await shopApi.getKits({
          search,
          category: selectedCategory,
          skill_level: selectedSkill,
          sort,
          min_price: minPrice,
          max_price: maxPrice,
          in_stock: inStock ? '1' : '',
          page: pageNum,
          per_page: 12,
        });

        setItems((prev) => (append ? [...prev, ...(res.items || [])] : res.items || []));
        setMeta(res.meta || { currentPage: 1, lastPage: 1, total: 0, hasMore: false });
      } catch {
        if (!append) setItems([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [search, selectedCategory, selectedSkill, sort, minPrice, maxPrice, inStock]
  );

  useEffect(() => {
    fetchPage(1, false);
  }, [fetchPage]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !meta.hasMore || loading || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && meta.hasMore && !loadingMore) {
          fetchPage(meta.currentPage + 1, true);
        }
      },
      { rootMargin: '250px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [meta, loading, loadingMore, fetchPage]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const setPriceRange = (min, max) => {
    const next = new URLSearchParams(searchParams);
    if (min) next.set('min_price', min);
    else next.delete('min_price');
    if (max) next.set('max_price', max);
    else next.delete('max_price');
    setSearchParams(next);
    setPricePopover(false);
  };

  const toggleCategory = (cat) => {
    const list = selectedCategory ? selectedCategory.split(',').filter(Boolean) : [];
    const next = list.includes(cat) ? list.filter((c) => c !== cat) : [...list, cat];
    updateParam('category', next.join(','));
  };

  const resetAll = () => setSearchParams({});
  const activeCategories = selectedCategory ? selectedCategory.split(',').filter(Boolean) : [];

  const activeFilterCount =
    activeCategories.length + (selectedSkill ? 1 : 0) + (minPrice || maxPrice ? 1 : 0) + (inStock ? 1 : 0);

  const pageHeading = activeCategories.length
    ? `${activeCategories.map((c) => c.charAt(0).toUpperCase() + c.slice(1)).join(', ')} Kits`
    : search
    ? `Search: "${search}"`
    : 'All Product Kits';

  return (
    <div className="min-h-[75vh] bg-[#f7f8fa] pb-14 text-gray-900">
      {/* Listing Header (matches listing.blade.php) */}
      <section className="mb-6 border-b border-[#e6e8ec] bg-white py-7">
        <div className="mx-auto flex max-w-[1320px] flex-col justify-between gap-4 px-4 sm:px-6 md:flex-row md:items-center">
          <div>
            <h1 className="m-0 font-heading text-[clamp(24px,2.8vw,34px)] font-extrabold tracking-tight text-gray-900">
              {pageHeading}
            </h1>
            <p className="mb-0 mt-1.5 text-[14px] text-gray-500">
              Hands-on DIY robotics, IoT &amp; sensor kits engineered for young innovators and classrooms.
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full border border-[#e2e5ea] bg-[#f8fafc] px-4 text-[13.5px] font-bold text-gray-900 transition-all duration-150 hover:border-[#0f172a] hover:bg-[#0f172a] hover:text-white md:self-auto"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Shop</span>
          </Link>
        </div>
      </section>

      {/* Main Horizontal Filter Toolbar + Full-Width 4-Column Product Grid */}
      <section className="pt-1">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div
            ref={toolbarRef}
            className="relative z-30 mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#e6e8ec] bg-white px-4 py-3 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Filter By Drawer Trigger */}
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className={`inline-flex h-10 items-center gap-2 rounded-xl border-[1.5px] px-3.5 text-[13.5px] font-bold transition-all ${
                  activeFilterCount > 0
                    ? 'border-[#0f172a] bg-[#0f172a] text-white'
                    : 'border-[#e2e5ea] bg-[#f8fafc] text-gray-900 hover:border-[#0f172a] hover:bg-[#0f172a] hover:text-white'
                }`}
              >
                <Sliders className="h-3.5 w-3.5" />
                <span>Filter By</span>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#d62736] px-1.5 text-[11px] font-extrabold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {/* Inline Skill Level Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSkillPopover((o) => !o);
                    setPricePopover(false);
                  }}
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border-[1.5px] px-3.5 text-[13.5px] font-bold transition-all ${
                    selectedSkill
                      ? 'border-[#0f172a] bg-[#0f172a] text-white'
                      : 'border-[#e2e5ea] bg-[#f8fafc] text-gray-900 hover:border-[#0f172a] hover:bg-[#0f172a] hover:text-white'
                  }`}
                >
                  <Signal className="h-3.5 w-3.5" />
                  <span>{selectedSkill || 'Skill Level'}</span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${skillPopover ? 'rotate-180' : ''}`} />
                </button>

                {skillPopover && (
                  <div className="absolute left-0 top-[calc(100%+7px)] z-40 w-[280px] rounded-2xl border border-[#e2e5ea] bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.14)]">
                    <p className="mb-3 text-sm font-bold text-gray-900">Choose Skill Level</p>
                    <div className="flex flex-wrap gap-2">
                      {SKILL_OPTIONS.map((lvl) => {
                        const active = selectedSkill === lvl;
                        return (
                          <button
                            key={lvl}
                            type="button"
                            onClick={() => {
                              updateParam('skill_level', active ? '' : lvl);
                              setSkillPopover(false);
                            }}
                            className={`rounded-lg border px-3.5 py-2 text-[13px] font-semibold transition-all ${
                              active
                                ? 'border-[#d62736] bg-[#d62736] text-white'
                                : 'border-gray-200 bg-gray-100 text-gray-700 hover:border-[#d62736] hover:text-[#d62736]'
                            }`}
                          >
                            {lvl}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Inline Price Range Popover */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setPricePopover((o) => !o);
                    setSkillPopover(false);
                  }}
                  className={`inline-flex h-10 items-center gap-2 rounded-xl border-[1.5px] px-3.5 text-[13.5px] font-bold transition-all ${
                    minPrice || maxPrice
                      ? 'border-[#0f172a] bg-[#0f172a] text-white'
                      : 'border-[#e2e5ea] bg-[#f8fafc] text-gray-900 hover:border-[#0f172a] hover:bg-[#0f172a] hover:text-white'
                  }`}
                >
                  <IndianRupee className="h-3.5 w-3.5" />
                  <span>
                    {minPrice || maxPrice
                      ? `₹${minPrice || 0}${maxPrice ? ` – ₹${maxPrice}` : '+'}`
                      : 'Price'}
                  </span>
                  <ChevronDown className={`h-3 w-3 transition-transform ${pricePopover ? 'rotate-180' : ''}`} />
                </button>

                {pricePopover && (
                  <div className="absolute left-0 top-[calc(100%+7px)] z-40 w-[290px] rounded-2xl border border-[#e2e5ea] bg-white p-4 shadow-[0_18px_40px_rgba(15,23,42,0.14)]">
                    <p className="mb-2.5 text-sm font-bold text-gray-900">Price Range</p>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: 'All Prices', min: '', max: '' },
                        { label: 'Under ₹500', min: '', max: '500' },
                        { label: '₹500 – ₹1,500', min: '500', max: '1500' },
                        { label: '₹1,500 – ₹2,500', min: '1500', max: '2500' },
                        { label: '₹2,500+', min: '2500', max: '' },
                      ].map((p) => {
                        const active = minPrice === p.min && maxPrice === p.max;
                        return (
                          <button
                            key={p.label}
                            type="button"
                            onClick={() => setPriceRange(p.min, p.max)}
                            className={`rounded-lg border px-2.5 py-2 text-[12.5px] font-bold transition ${
                              active
                                ? 'border-[#0f172a] bg-[#0f172a] text-white'
                                : 'border-[#e2e5ea] bg-[#f8fafc] text-gray-700 hover:bg-[#0f172a] hover:text-white'
                            }`}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sort Dropdown on Right */}
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="ml-auto h-10 rounded-xl border border-[#e2e5ea] bg-[#f8fafc] px-3.5 text-[13.5px] font-semibold text-gray-800 outline-none focus:border-[#d62736]"
            >
              <option value="popular">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="discount">Best Discount</option>
              <option value="newest">Newest First</option>
            </select>
          </div>

          {/* Active Filter Chips */}
          {(activeFilterCount > 0 || search) && (
            <div className="mb-5 flex flex-wrap items-center gap-2">
              {search && (
                <button
                  type="button"
                  onClick={() => updateParam('search', '')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1 text-xs font-bold text-gray-800"
                >
                  Search: {search} <X className="h-3 w-3 text-[#d62736]" />
                </button>
              )}
              {activeCategories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleCategory(c)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1 text-xs font-bold capitalize text-gray-800"
                >
                  {c} <X className="h-3 w-3 text-[#d62736]" />
                </button>
              ))}
              {selectedSkill && (
                <button
                  type="button"
                  onClick={() => updateParam('skill_level', '')}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1 text-xs font-bold text-gray-800"
                >
                  {selectedSkill} <X className="h-3 w-3 text-[#d62736]" />
                </button>
              )}
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#d62736] hover:underline"
              >
                <RotateCcw className="h-3 w-3" /> Clear All
              </button>
            </div>
          )}

          {/* Full-Width 4-Column Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-80 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-3xl border border-gray-200 bg-white py-16 text-center shadow-sm">
              <p className="font-heading text-lg font-bold text-slate-900">No Matching Kits Found</p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-4 rounded-xl bg-[#d62736] px-5 py-2.5 text-xs font-bold text-white"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((kit) => (
                  <KitCard key={kit.id} kit={kit} />
                ))}
              </div>

              <div ref={sentinelRef} className="mt-8 flex flex-col items-center">
                {loadingMore && (
                  <div className="py-5">
                    <span className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-red-200 border-t-[#d62736]" />
                  </div>
                )}
                {!meta.hasMore && items.length > 0 && (
                  <p className="py-4 text-xs font-semibold text-gray-400">
                    Showing all {meta.total} product kits
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Slide-Over Left Filter Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setDrawerOpen(false)} />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-gray-200 pb-4">
                <h5 className="flex items-center gap-2 font-heading text-lg font-bold text-gray-900">
                  <Sliders className="h-4 w-4 text-[#d62736]" /> Filter Product Kits
                </h5>
                <button type="button" onClick={() => setDrawerOpen(false)} className="text-slate-500 hover:text-slate-900">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div>
                <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Categories
                </h4>
                <div className="space-y-2.5">
                  {CATEGORY_OPTIONS.map((cat) => (
                    <label key={cat} className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-800">
                      <input
                        type="checkbox"
                        checked={activeCategories.includes(cat)}
                        onChange={() => toggleCategory(cat)}
                        className="h-4 w-4 rounded border-slate-300 text-[#d62736] focus:ring-[#d62736]"
                      />
                      <span className="capitalize">{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Skill Level
                </h4>
                <div className="flex flex-wrap gap-2">
                  {SKILL_OPTIONS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => updateParam('skill_level', selectedSkill === lvl ? '' : lvl)}
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        selectedSkill === lvl
                          ? 'bg-[#d62736] text-white'
                          : 'border border-gray-200 bg-gray-100 text-gray-700'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-xs font-bold text-slate-800">
                <span>In Stock Only</span>
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => updateParam('in_stock', e.target.checked ? '1' : '')}
                  className="h-4 w-4 rounded border-slate-300 text-[#d62736]"
                />
              </label>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  setDrawerOpen(false);
                }}
                className="rounded-xl border border-gray-300 bg-white py-2.5 text-xs font-bold text-gray-700 hover:bg-[#0f172a] hover:text-white"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-xl bg-[#d62736] py-2.5 text-xs font-bold text-white shadow-[0_10px_24px_rgba(214,39,54,0.36)] hover:bg-[#b91c1c]"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
