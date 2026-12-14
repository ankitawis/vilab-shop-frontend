import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Flame,
  GraduationCap,
  Heart,
  Headset,
  Layers,
  Mail,
  ShieldCheck,
  Star,
  Tag,
  Truck,
  Zap,
} from 'lucide-react';
import { assetUrl, shopApi } from '../api/shopApi';
import KitSliderSection from '../components/KitSliderSection';

export default function HomePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bannerIdx, setBannerIdx] = useState(0);
  const [spotlightIdx, setSpotlightIdx] = useState(0);

  useEffect(() => {
    shopApi
      .getHome()
      .then((res) => setData(res))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const banners = data?.heroBanners || [];
  useEffect(() => {
    if (banners.length <= 1) return;
    const id = setInterval(() => {
      setBannerIdx((i) => (i + 1) % banners.length);
    }, 5000);
    return () => clearInterval(id);
  }, [banners.length]);

  const spotlights = data?.spotlightKits || [];
  useEffect(() => {
    if (spotlights.length <= 1) return;
    const id = setInterval(() => {
      setSpotlightIdx((i) => (i + 1) % spotlights.length);
    }, 4500);
    return () => clearInterval(id);
  }, [spotlights.length]);

  const categories = data?.categories || [];
  const activeBanner = banners[bannerIdx];
  const activeSpotlight = spotlights[spotlightIdx];

  const quickPanels = [
    {
      title: 'Robotics Kits',
      subtitle: 'DIY Smart Bots & Cars',
      bg: '#fdeaea',
      border: '#f8d2d2',
      image: '/assets/images/shop-categories/robotics.webp',
      url: '/listing?category=robotics',
    },
    {
      title: 'Electronics & Boards',
      subtitle: 'Arduino, Shields & Kits',
      bg: '#eaf1ff',
      border: '#d5e3ff',
      image: '/assets/images/shop-categories/electronics.webp',
      url: '/listing?category=electronics',
    },
    {
      title: 'Motors & Drivers',
      subtitle: 'BO Motors, Servos & Gears',
      bg: '#f1ebfd',
      border: '#e2d6fb',
      image: '/assets/images/shop-categories/motors.webp',
      url: '/listing?category=motors',
    },
    {
      title: 'Smart Sensors',
      subtitle: 'Ultrasonic, IR & IoT Gear',
      bg: '#e6f6f2',
      border: '#cdece4',
      image: '/assets/images/shop-categories/sensors.webp',
      url: '/listing?category=sensors',
    },
  ];

  const testimonials = [
    {
      quote:
        'The robotics kits arrived pre-sorted with clear step-by-step manuals. Our Grade 7 students built their first obstacle-avoiding bot in a single lab session.',
      name: 'Ananya Deshmukh',
      role: 'STEM Coordinator, Delhi Public School',
      initials: 'AD',
      badgeBg: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
      accent: 'linear-gradient(90deg, #ef4444, #f97316)',
      tag: 'School Lab',
    },
    {
      quote:
        'Component quality is consistently reliable—motors, drivers, and sensors work right out of the box. Bulk pricing made equipping our entire makerspace effortless.',
      name: 'Rohan Kulkarni',
      role: 'Robotics Mentor, Pune Makerspace',
      initials: 'RK',
      badgeBg: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
      accent: 'linear-gradient(90deg, #0f172a, #4f46e5)',
      tag: 'Bulk Order',
    },
    {
      quote:
        'Ordered the IoT & Sensor starter bundle for my son. The guided project sheets kept him engaged for weeks without needing constant supervision.',
      name: 'Meera Nair',
      role: 'Parent & Engineer, Bengaluru',
      initials: 'MN',
      badgeBg: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)',
      accent: 'linear-gradient(90deg, #f59e0b, #eab308)',
      tag: 'DIY Learner',
    },
  ];

  if (loading) {
    return (
      <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-12 sm:px-6">
        <div className="h-[520px] animate-pulse rounded-3xl bg-slate-200" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
        <div className="grid gap-5 sm:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-80 animate-pulse rounded-2xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f8fa] pb-16 text-gray-900">
      {/* 1. Hero Banner Slider (exact hero-banner.blade.php match) */}
      <section className="relative overflow-hidden bg-[#0d1017]">
        {activeBanner && (
          <div className="relative flex min-h-[440px] items-center overflow-hidden bg-[#1a090d] py-12 lg:min-h-[540px] lg:py-20">
            <img
              src={assetUrl(activeBanner.image)}
              alt={`${activeBanner.title} ${activeBanner.highlight}`}
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right transition-all duration-700"
              style={{ opacity: 0.65 }}
            />

            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(13, 10, 14, 0.72) 0%, rgba(13, 10, 14, 0.35) 45%, rgba(13, 10, 14, 0.05) 100%)',
              }}
            />

            <div className="relative z-10 mx-auto w-full max-w-[1320px] px-4 sm:px-6">
              <div className="max-w-[540px]">
                <h1 className="mb-3 font-heading text-[clamp(28px,3.6vw,46px)] font-extrabold leading-[1.12] tracking-tight text-white">
                  {activeBanner.title}
                  <br />
                  <span className="text-[#ff5a67]">{activeBanner.highlight}</span>
                </h1>
                <p className="mb-5 max-w-[480px] text-[15.5px] leading-[1.55] text-white/85">
                  {activeBanner.description}
                </p>

                <div className="mb-6 flex flex-wrap items-center gap-3.5">
                  <div className="inline-flex items-baseline gap-2 rounded-xl border border-white/15 bg-black/35 px-3.5 py-1.5 text-white backdrop-blur-sm">
                    <span className="text-xs text-white/75">Starting at</span>
                    <span className="text-[21px] font-extrabold text-[#ff5a67]">
                      ₹{Number(activeBanner.startingPrice || 1499).toLocaleString('en-IN')}
                    </span>
                    {Number(activeBanner.compareAtPrice) > Number(activeBanner.startingPrice) && (
                      <span className="text-[13.5px] text-white/50 line-through">
                        ₹{Number(activeBanner.compareAtPrice).toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  {Number(activeBanner.savePct) > 0 && (
                    <span className="shrink-0 rounded-full bg-[#d62736] px-3 py-1 text-[11.5px] font-extrabold text-white shadow-sm">
                      FLAT {activeBanner.savePct}% OFF
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={activeBanner.ctaLink}
                    className="inline-flex items-center gap-2 rounded-[10px] bg-[#d62736] px-6 py-3 text-[14.5px] font-bold text-white shadow-[0_10px_24px_rgba(214,39,54,0.36)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#b91c1c]"
                  >
                    <span>{activeBanner.ctaLabel}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/listing"
                    className="inline-flex items-center gap-2 rounded-[10px] border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-all duration-200 hover:border-white/45 hover:bg-white/20"
                  >
                    <span>Browse All Kits</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>

            {banners.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setBannerIdx((i) => (i - 1 + banners.length) % banners.length)}
                  aria-label="Previous slide"
                  className="absolute left-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white sm:flex"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setBannerIdx((i) => (i + 1) % banners.length)}
                  aria-label="Next slide"
                  className="absolute right-3 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow-lg hover:bg-white sm:flex"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2">
                  {banners.map((b, idx) => (
                    <button
                      key={b.id}
                      type="button"
                      aria-label={`Slide ${idx + 1}`}
                      onClick={() => setBannerIdx(idx)}
                      className={`h-2 rounded-full transition-all ${
                        idx === bannerIdx ? 'w-7 bg-[#f59e0b]' : 'w-2 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* 2. USP Strip */}
      <section className="border-b border-gray-200/80 bg-white">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-4 px-4 py-5 sm:px-6 lg:grid-cols-4">
          {[
            { icon: Cpu, title: '100% Hands-On DIY', sub: 'Complete plug & build kits' },
            { icon: GraduationCap, title: 'Curriculum Aligned', sub: 'Step-by-step project guides' },
            { icon: Truck, title: 'Pan-India Delivery', sub: 'Safe tracked dispatch' },
            { icon: ShieldCheck, title: 'School Lab Ready', sub: 'Trusted by 120+ schools' },
          ].map((u) => (
            <div key={u.title} className="flex items-center gap-3 rounded-xl px-2 py-1">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#d62736]">
                <u.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-slate-900 sm:text-sm">{u.title}</div>
                <div className="truncate text-[11px] text-slate-500">{u.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Shop by Categories (6 Circular WebP Badges) */}
      <section className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-7 sm:gap-12">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              to={cat.slug === 'all' ? '/listing' : `/listing?category=${cat.slug}`}
              className="group flex flex-col items-center gap-2.5 text-center"
            >
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-white p-3 shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:border-[#d62736] group-hover:shadow-md sm:h-28 sm:w-28">
                <img
                  src={assetUrl(cat.image)}
                  alt={cat.label}
                  className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <span className="text-[15px] font-bold text-slate-800 group-hover:text-[#d62736]">
                {cat.label}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Top Rated Slider */}
      <KitSliderSection
        badge="Highly Rated"
        badgeIcon={<Star className="h-3.5 w-3.5 fill-[#d62736] text-[#d62736]" />}
        titlePrefix="Top"
        titleHighlight="Rated"
        viewAllLink="/listing"
        kits={data?.topRated || []}
      />

      {/* 4b. Featured Quick-Category Sidebar (4 stacked pastel cards) + Right Framed Spotlight Carousel */}
      {spotlights.length > 0 && activeSpotlight && (
        <section className="pb-2 pt-9" aria-label="Featured Hardware Showcase">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-12">
              {/* Left 4 Stacked Category Shortcut Cards */}
              <div className="flex flex-col gap-2.5 lg:col-span-3">
                {quickPanels.map((panel) => (
                  <Link
                    key={panel.title}
                    to={panel.url}
                    style={{ backgroundColor: panel.bg, border: `1px solid ${panel.border}` }}
                    className="group flex flex-1 items-center justify-between gap-3 rounded-xl px-4 py-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_18px_rgba(15,23,42,0.08)]"
                  >
                    <div className="min-w-0">
                      <div className="text-[15px] font-extrabold leading-snug text-gray-900 transition-colors group-hover:text-[#d62736]">
                        {panel.title}
                      </div>
                      <div className="mt-0.5 text-[11.5px] font-semibold text-gray-600">
                        {panel.subtitle}
                      </div>
                    </div>
                    <div className="flex h-[54px] w-[62px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white bg-white/85 p-1.5 shadow-sm">
                      <img
                        src={assetUrl(panel.image)}
                        alt={panel.title}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                        loading="lazy"
                      />
                    </div>
                  </Link>
                ))}
              </div>

              {/* Right Framed Spotlight Carousel */}
              <div className="lg:col-span-9">
                <div className="flex h-full flex-col justify-center rounded-2xl border border-[#dfe5ee] bg-[#edf1f7] p-3 sm:p-4">
                  <div className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="grid min-h-[290px] grid-cols-1 items-center sm:min-h-[320px] md:grid-cols-12">
                      {/* Slide Copy */}
                      <div className="flex flex-col justify-center p-5 sm:p-7 md:col-span-7">
                        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.05em] text-[#d62736]">
                              <Zap className="h-3 w-3" /> Featured Kit
                            </span>
                            {activeSpotlight.skillLevel && (
                              <span className="rounded-full bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white">
                                {activeSpotlight.skillLevel}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSpotlightIdx((i) => (i - 1 + spotlights.length) % spotlights.length)}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-[#d62736] hover:text-[#d62736]"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setSpotlightIdx((i) => (i + 1) % spotlights.length)}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:border-[#d62736] hover:text-[#d62736]"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <h3 className="font-heading text-xl font-extrabold text-gray-900 sm:text-2xl">
                          {activeSpotlight.name}
                        </h3>
                        <p className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed text-gray-600">
                          {activeSpotlight.shortDesc ||
                            'Complete DIY robotics and STEM electronics hardware kit with step-by-step guided project manuals.'}
                        </p>

                        <div className="mt-4 flex flex-wrap items-baseline gap-2.5">
                          <span className="text-2xl font-extrabold text-slate-900">
                            ₹{Number(activeSpotlight.price).toLocaleString('en-IN')}
                          </span>
                          {activeSpotlight.compareAtPrice > activeSpotlight.price && (
                            <span className="text-sm text-gray-400 line-through">
                              ₹{Number(activeSpotlight.compareAtPrice).toLocaleString('en-IN')}
                            </span>
                          )}
                          {activeSpotlight.discountPercent > 0 && (
                            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-extrabold text-emerald-700">
                              {activeSpotlight.discountPercent}% OFF
                            </span>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                          <Link
                            to={`/store/${activeSpotlight.sku}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#d62736] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#b91c1c]"
                          >
                            <span>View Kit Details</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            to="/listing"
                            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
                          >
                            All Kits
                          </Link>
                        </div>
                      </div>

                      {/* Slide Product Photo */}
                      <div className="flex h-full min-h-[240px] items-center justify-center bg-gradient-to-br from-slate-50 to-white p-6 md:col-span-5">
                        <img
                          src={assetUrl(activeSpotlight.primaryImage)}
                          alt={activeSpotlight.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                          }}
                          className="max-h-56 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 5. Promo Deal Banner (Centered UP TO X% OFF + robotics.webp) */}
      <section className="pb-2 pt-7">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_85%_30%,rgba(214,39,54,0.34),transparent_55%),linear-gradient(125deg,#0d1017_0%,#1a1d26_55%,#2b1018_100%)] p-6 text-white shadow-[0_14px_34px_rgba(15,23,42,0.14)] sm:p-8 lg:p-10">
            <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-red-400/40 bg-red-500/15 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-red-300">
                  <Flame className="h-3.5 w-3.5" /> Limited Time STEM Offer
                </span>

                <h3 className="m-0 font-heading text-[clamp(22px,2.6vw,34px)] font-extrabold leading-tight tracking-tight text-white">
                  Upgrade Your Lab With <span className="text-[#ff5a67]">Mega Robotics Combos</span>
                </h3>

                <p className="mb-0 mt-2.5 max-w-2xl text-[14.5px] leading-relaxed text-white/80 sm:text-[15.5px]">
                  Save big on classroom-ready robotics, Arduino &amp; sensor starter kits with step-by-step project manuals.
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    to="/listing?sort=discount"
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#d62736] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(214,39,54,0.36)] transition-all duration-150 hover:bg-[#b91c1c]"
                  >
                    <span>Shop Top Deals</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  <Link
                    to="/listing"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-white/20"
                  >
                    <span>Browse All Kits</span>
                  </Link>
                </div>
              </div>

              <div className="flex items-center justify-center lg:col-span-4 lg:justify-end">
                <div className="relative flex h-[176px] w-[176px] items-center justify-center rounded-full border border-white/20 bg-white/10 p-6 shadow-[inset_0_0_24px_rgba(255,255,255,0.06)] sm:h-[200px] sm:w-[200px]">
                  <span
                    className="absolute whitespace-nowrap rounded-full border-2 border-[#1b151a] bg-[#d62736] px-4 py-1 text-xs font-extrabold tracking-wide text-white shadow-[0_6px_18px_rgba(214,39,54,0.38)]"
                    style={{ top: '-12px', left: '50%', transform: 'translateX(-50%)' }}
                  >
                    UP TO {data?.maxDealPct || 47}% OFF
                  </span>
                  <img
                    src={assetUrl('/assets/images/shop-categories/robotics.webp')}
                    alt="Upgrade Your Lab With Mega Robotics Combos"
                    className="h-full w-full object-contain drop-shadow-[0_10px_22px_rgba(0,0,0,0.35)]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Best Sellers Slider */}
      <KitSliderSection
        badge="Most Popular"
        badgeIcon={<Flame className="h-3.5 w-3.5 text-[#d62736]" />}
        titlePrefix="Best"
        titleHighlight="Sellers"
        viewAllLink="/listing"
        kits={data?.bestSellers || []}
      />

      {/* 7. Hardware Store CTA Banner (exact school-cta-banner.blade.php match) */}
      <section className="pb-2 pt-7">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div
            className="group relative flex items-center overflow-hidden rounded-3xl border border-white/10 p-6 text-white shadow-[0_16px_40px_rgba(15,23,42,0.16)] sm:p-8 lg:p-10"
            style={{ backgroundColor: '#0b1526', minHeight: '280px' }}
          >
            <img
              src={assetUrl(data?.ctaBgImage || '/assets/images/shop-banners/ctabg.webp')}
              alt="Build Smarter With DIY Robotics Kits"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right transition-transform duration-500 group-hover:scale-105"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(10, 18, 34, 0.90) 0%, rgba(10, 18, 34, 0.62) 48%, rgba(10, 18, 34, 0.08) 100%)',
              }}
            />
            <div className="relative z-10 grid w-full grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h3 className="m-0 font-heading text-[clamp(22px,2.6vw,34px)] font-extrabold leading-tight tracking-tight text-white">
                  Build Smarter With <span className="text-[#ff5a67]">DIY Robotics Kits</span>
                </h3>
                <p className="mb-0 mt-2.5 max-w-xl text-[14.5px] leading-relaxed text-slate-300 sm:text-[15.5px]">
                  Grab plug-and-play robot cars, Arduino boards, motors, and precision sensors — tested hardware shipped fast across India.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/listing?category=robotics"
                    className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#d62736] px-6 text-sm font-extrabold text-white shadow-[0_8px_22px_rgba(214,39,54,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#b91c1c]"
                  >
                    <span>Shop Robotics Kits</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/listing?sort=discount"
                    className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20"
                  >
                    <span>View Top Deals</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Top Deals Slider */}
      <KitSliderSection
        badge="Limited Offers"
        badgeIcon={<Tag className="h-3.5 w-3.5 text-[#d62736]" />}
        titlePrefix="Top"
        titleHighlight="Deals"
        viewAllLink="/listing?sort=discount"
        kits={data?.topDeals || []}
      />

      {/* 9. Category Bento Grid (exact category-bento-grid.blade.php match) */}
      <section className="pb-6 pt-8">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <span className="mb-1 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-red-600">
                <Layers className="h-3.5 w-3.5" /> Explore By Domain
              </span>
              <h2 className="m-0 font-heading text-[22px] font-extrabold tracking-tight text-gray-900 sm:text-[26px]">
                Build Across <span className="text-red-600">Categories</span>
              </h2>
            </div>

            <Link
              to="/listing"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-700 transition-colors hover:text-red-600"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.bentoBlocks || []).map((block, idx) => (
              <Link
                key={block.title}
                to={block.link}
                className={`group relative flex flex-col justify-end overflow-hidden rounded-3xl p-6 text-white shadow-lg transition-all duration-300 hover:-translate-y-1 ${
                  idx === 0
                    ? 'min-h-[260px] lg:col-span-2 lg:row-span-2 lg:min-h-[340px]'
                    : 'min-h-[160px]'
                }`}
              >
                <img
                  src={assetUrl(block.image)}
                  alt={block.title}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(15,23,42,0.18) 0%, rgba(15,23,42,0.88) 100%)',
                  }}
                />
                <div className="relative z-10">
                  <span className="inline-block rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-sm">
                    {block.badge}
                  </span>
                  <h3 className="mt-2.5 font-heading text-xl font-extrabold text-white sm:text-2xl">
                    {block.title}
                  </h3>
                  <p className="mt-1 max-w-md text-xs text-slate-200">{block.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Testimonials (exact testimonials.blade.php match) */}
      <section className="pb-12 pt-8">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div
            className="rounded-3xl border border-gray-200/80 p-6 shadow-[0_12px_36px_rgba(15,23,42,0.04)] sm:p-8 lg:p-10"
            style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}
          >
            <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-red-600">
                  <Heart className="h-3.5 w-3.5 fill-red-600" /> Trusted By Educators &amp; Makers
                </span>
                <h2 className="m-0 font-heading text-[24px] font-extrabold tracking-tight text-gray-900 sm:text-[28px]">
                  What Schools &amp; Learners <span className="text-red-600">Say</span>
                </h2>
              </div>

              <div className="inline-flex items-center gap-2.5 self-start rounded-full border border-amber-200/90 bg-white px-4 py-2 text-xs font-bold text-gray-800 shadow-sm sm:self-auto">
                <span className="flex items-center gap-1 font-extrabold text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-500" /> 4.9/5
                </span>
                <span className="h-1 w-1 rounded-full bg-gray-300" />
                <span className="text-gray-600">120+ schools &amp; 5,000+ kits</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {testimonials.map((item) => (
                <div
                  key={item.name}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-6 shadow-[0_8px_24px_rgba(15,23,42,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_38px_rgba(15,23,42,0.1)]"
                >
                  <div className="absolute inset-x-0 top-0 h-1" style={{ background: item.accent }} />
                  <div className="relative z-10">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs text-amber-400">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-400" />
                        ))}
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {item.tag}
                      </span>
                    </div>
                    <p className="m-0 text-[14.5px] leading-relaxed text-gray-700">"{item.quote}"</p>
                  </div>

                  <div className="relative z-10 mt-6 flex items-center gap-3 border-t border-gray-100 pt-4">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-sm"
                      style={{ background: item.badgeBg }}
                    >
                      {item.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-extrabold text-gray-900">{item.name}</div>
                      <div className="truncate text-xs text-gray-500">{item.role}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 11. Contact CTA Banner (exact contact-cta-banner.blade.php match) */}
      <section className="pt-4">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div
            className="relative overflow-hidden rounded-3xl border border-rose-200/80 p-6 shadow-[0_14px_34px_rgba(15,23,42,0.06)] sm:p-8 lg:p-10"
            style={{
              background:
                'radial-gradient(circle at 90% 15%, rgba(252, 197, 11, 0.16) 0%, transparent 45%), linear-gradient(135deg, #fff1f2 0%, #ffffff 55%, #fefce8 100%)',
            }}
          >
            <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <span
                  className="mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em]"
                  style={{ background: '#ffe4e6', border: '1px solid #fecdd3', color: '#be123c' }}
                >
                  <Headset className="h-3.5 w-3.5" /> Need Expert Help?
                </span>

                <h3 className="m-0 font-heading text-[clamp(22px,2.5vw,32px)] font-extrabold leading-tight tracking-tight text-gray-900">
                  Have Questions About <span style={{ color: '#dc2626' }}>Kits or Bulk Orders?</span>
                </h3>

                <p className="mb-0 mt-2.5 text-[14.5px] leading-relaxed text-gray-600 sm:text-[15.5px]">
                  Connect with our STEM team for custom school lab quotes, curriculum recommendations, or order support.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <Link
                  to="/contact"
                  className="inline-flex h-12 items-center gap-2 rounded-xl px-7 text-sm font-extrabold text-white transition-all duration-200 hover:-translate-y-0.5"
                  style={{ background: '#dc2626', boxShadow: '0 10px 24px rgba(220, 38, 38, 0.28)' }}
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Contact Us</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <Link
                  to="/listing"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-gray-300 bg-white px-5 text-sm font-bold text-gray-800 transition-colors duration-200 hover:border-gray-400 hover:bg-gray-50"
                >
                  <span>Browse All Kits</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
