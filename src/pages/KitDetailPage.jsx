import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  Flame,
  GraduationCap,
  Headset,
  HelpCircle,
  MessageCircleQuestion,
  Minus,
  PenLine,
  PlayCircle,
  Plus,
  SearchCheck,
  Send,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Tag,
  Truck,
  UserCheck,
  Wrench,
  Zap,
} from 'lucide-react';
import { assetUrl, shopApi } from '../api/shopApi';
import { useShop } from '../context/ShopContext';
import KitSliderSection from '../components/KitSliderSection';

export default function KitDetailPage() {
  const { sku } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart, showToast } = useShop();

  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState('');
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);
  const [activeEco, setActiveEco] = useState(0);
  const [reviewFormOpen, setReviewFormOpen] = useState(false);

  // Review state
  const [revName, setRevName] = useState('');
  const [revEmail, setRevEmail] = useState('');
  const [revTitle, setRevTitle] = useState('');
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  // Enquiry state
  const [enqName, setEnqName] = useState('');
  const [enqEmail, setEnqEmail] = useState('');
  const [enqPhone, setEnqPhone] = useState('');
  const [enqQuestion, setEnqQuestion] = useState('');
  const [submittingEnq, setSubmittingEnq] = useState(false);

  useEffect(() => {
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    shopApi
      .getKitBySku(sku)
      .then((res) => {
        setPayload(res);
        setActiveImg(res.kit?.primaryImage || '');
        setQty(1);
        setActiveEco(0);
        setOpenFaq(0);
      })
      .catch(() => setPayload(null))
      .finally(() => setLoading(false));
  }, [sku]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="h-[460px] animate-pulse rounded-3xl bg-slate-100 lg:col-span-6" />
          <div className="h-[460px] animate-pulse rounded-3xl bg-slate-100 lg:col-span-6" />
        </div>
      </div>
    );
  }

  if (!payload?.kit) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-extrabold text-slate-900">Kit Not Found</h1>
        <p className="mt-2 text-sm text-slate-500">The requested hardware kit may have moved or been archived.</p>
        <Link
          to="/listing"
          className="mt-6 inline-block rounded-xl bg-[#d62736] px-6 py-3 text-sm font-bold text-white"
        >
          Browse All Kits
        </Link>
      </div>
    );
  }

  const {
    kit,
    faqs = [],
    reviews = [],
    reviewSummary = { count: reviews.length, average: 0, breakdown: {} },
    enquiries = [],
    relatedKits = [],
  } = payload;

  const images = kit.images?.length ? kit.images : [kit.primaryImage];
  const inCart = isInCart(kit.id);
  const savings = Math.max(0, Number(kit.compareAtPrice || 0) - Number(kit.price || 0));

  const handleAdd = async () => {
    if (!kit.inStock || adding) return;
    if (inCart) {
      navigate('/cart');
      return;
    }
    setAdding(true);
    await addToCart(kit.id, qty);
    setAdding(false);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmittingReview(true);
    try {
      const res = await shopApi.submitReview(kit.sku, {
        name: revName,
        email: revEmail || undefined,
        title: revTitle,
        rating: revRating,
        text: revText,
      });
      setPayload((prev) => {
        const nextReviews = [res.review, ...(prev.reviews || [])];
        const count = nextReviews.length;
        const average = count ? Number((nextReviews.reduce((s, r) => s + r.rating, 0) / count).toFixed(1)) : 0;
        const breakdown = {};
        [5, 4, 3, 2, 1].forEach((star) => {
          const c = nextReviews.filter((r) => r.rating === star).length;
          breakdown[star] = { count: c, pct: count ? Math.round((c / count) * 100) : 0 };
        });
        return {
          ...prev,
          reviews: nextReviews,
          reviewSummary: { count, average, breakdown },
        };
      });
      setRevName('');
      setRevEmail('');
      setRevTitle('');
      setRevText('');
      setRevRating(5);
      setReviewFormOpen(false);
      showToast('Thank you! Your review has been published.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setSubmittingEnq(true);
    try {
      const res = await shopApi.submitEnquiry(kit.sku, {
        name: enqName,
        email: enqEmail,
        phone: enqPhone,
        question: enqQuestion,
      });
      setPayload((prev) => ({
        ...prev,
        enquiries: [
          {
            id: Date.now(),
            name: enqName,
            question: enqQuestion,
            answer: null,
            createdAt: 'Just now',
          },
          ...(prev.enquiries || []),
        ],
      }));
      setEnqName('');
      setEnqEmail('');
      setEnqPhone('');
      setEnqQuestion('');
      showToast(res.message);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmittingEnq(false);
    }
  };

  return (
    <div className="bg-[#f7f8fa] pb-16 text-gray-900">
      {/* Breadcrumb Bar */}
      <div className="border-b border-[#e6e8ec] bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center gap-2 px-4 py-3 text-xs font-medium text-gray-500 sm:px-6">
          <Link to="/" className="hover:text-[#d62736]">Shop</Link>
          <span>/</span>
          <Link to="/listing" className="hover:text-[#d62736]">Product Kits</Link>
          <span>/</span>
          <span className="truncate font-bold text-gray-900">{kit.name}</span>
        </div>
      </div>

      {/* Main Split: Sticky Gallery + Buy Box */}
      <section className="mx-auto max-w-[1320px] px-4 pt-6 sm:px-6">
        <div className="rounded-3xl border border-[#e6e8ec] bg-white p-5 shadow-[0_8px_28px_rgba(15,23,42,0.04)] sm:p-7">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Gallery Column */}
            <div className="lg:col-span-6">
              <div className="sticky top-24">
                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                  {images.length > 1 && (
                    <div className="flex shrink-0 flex-row gap-2.5 overflow-x-auto sm:w-20 sm:flex-col">
                      {images.map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setActiveImg(img)}
                          className={`h-18 w-18 shrink-0 overflow-hidden rounded-xl border-2 bg-white p-1.5 transition ${
                            activeImg === img
                              ? 'border-[#d62736] shadow-sm'
                              : 'border-slate-200 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={assetUrl(img)}
                            alt=""
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                            }}
                            className="h-full w-full object-contain"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <div
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = ((e.clientX - rect.left) / rect.width) * 100;
                      const y = ((e.clientY - rect.top) / rect.height) * 100;
                      setZoomOrigin({ x, y, active: true });
                    }}
                    onMouseLeave={() => setZoomOrigin((z) => ({ ...z, active: false }))}
                    style={{
                      background: 'radial-gradient(circle at center, #ffffff 0%, #f1f4f9 100%)',
                    }}
                    className="relative flex h-[310px] flex-1 select-none items-center justify-center overflow-hidden rounded-2xl border border-[#eef0f4] p-6 sm:h-[450px]"
                  >
                    <span className="absolute left-3.5 top-3.5 z-10 inline-flex items-center gap-1.5 rounded-lg bg-[#0f172a] px-3 py-1 text-xs font-bold tracking-[0.03em] text-white shadow-sm">
                      <Zap className="h-3.5 w-3.5 text-amber-400" /> {kit.skillLevel}
                    </span>

                    {kit.discountPercent > 0 && (
                      <span className="absolute right-3.5 top-3.5 z-10 rounded-lg bg-[#d62736] px-3 py-1 text-xs font-extrabold text-white shadow-sm">
                        {kit.discountPercent}% OFF
                      </span>
                    )}

                    <img
                      src={assetUrl(activeImg || kit.primaryImage)}
                      alt={kit.imageAlt || kit.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                      }}
                      style={{
                        transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                        transform: zoomOrigin.active ? 'scale(1.65)' : 'scale(1)',
                      }}
                      className="h-full w-full cursor-zoom-in object-contain transition-transform duration-200"
                    />

                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            const idx = images.indexOf(activeImg);
                            setActiveImg(images[(idx - 1 + images.length) % images.length]);
                          }}
                          className="absolute left-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-800 shadow-sm hover:bg-[#0f172a] hover:text-white"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const idx = images.indexOf(activeImg);
                            setActiveImg(images[(idx + 1) % images.length]);
                          }}
                          className="absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-gray-200 bg-white/90 text-gray-800 shadow-sm hover:bg-[#0f172a] hover:text-white"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}

                    <span className="pointer-events-none absolute bottom-3 right-3 z-10 hidden items-center gap-1.5 rounded-full border border-gray-200 bg-white/90 px-3 py-1 text-xs font-semibold text-gray-500 sm:inline-flex">
                      <SearchCheck className="h-3.5 w-3.5 text-gray-400" /> Hover to zoom
                    </span>
                  </div>
                </div>

                {/* 3 Trust Cards */}
                <div className="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-[#eef0f4] bg-[#f8fafc] p-2.5 text-center sm:flex-row sm:p-3 sm:text-left">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#d62736]">
                      <Cpu className="h-4 w-4" />
                    </span>
                    <span className="text-[11.5px] font-bold leading-snug text-gray-800 sm:text-[13px]">
                      100% Tested Hardware
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-[#eef0f4] bg-[#f8fafc] p-2.5 text-center sm:flex-row sm:p-3 sm:text-left">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#d62736]">
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <span className="text-[11.5px] font-bold leading-snug text-gray-800 sm:text-[13px]">
                      Step-by-Step Build Guide
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2 rounded-xl border border-[#eef0f4] bg-[#f8fafc] p-2.5 text-center sm:flex-row sm:p-3 sm:text-left">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#d62736]">
                      <ShieldCheck className="h-4 w-4" />
                    </span>
                    <span className="text-[11.5px] font-bold leading-snug text-gray-800 sm:text-[13px]">
                      Safe Classroom Ready
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Buy Box Column */}
            <div className="flex flex-col lg:col-span-6">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {kit.categories.map((cat) => (
                    <Link
                      key={cat}
                      to={`/listing?category=${cat}`}
                      className="rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold capitalize text-gray-700 transition-colors hover:border-[#0f172a] hover:bg-[#0f172a] hover:text-white"
                    >
                      {cat}
                    </Link>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {reviewSummary.count > 0 ? reviewSummary.average : '4.8'} ({reviewSummary.count} reviews)
                </span>
              </div>

              <h1 className="m-0 mb-3 font-heading text-[clamp(24px,2.5vw,34px)] font-extrabold leading-[1.2] tracking-tight text-gray-900">
                {kit.name}
              </h1>

              {kit.discountDesc && (
                <div className="mb-4 inline-flex items-center gap-2 self-start rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-extrabold text-[#be123c]">
                  <Tag className="h-3.5 w-3.5" />
                  <span>{kit.discountDesc}</span>
                </div>
              )}

              {/* Price Panel matching course_kit.blade.php */}
              <div className="mb-5 rounded-2xl border border-[#eef0f4] bg-[#f8fafc] p-5">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-3xl font-extrabold tracking-tight text-gray-900">
                    ₹{Number(kit.price).toLocaleString('en-IN')}
                  </span>
                  {kit.compareAtPrice > kit.price && (
                    <span className="text-lg font-semibold text-gray-400 line-through">
                      ₹{Number(kit.compareAtPrice).toLocaleString('en-IN')}
                    </span>
                  )}
                  {kit.discountPercent > 0 && (
                    <span className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-extrabold text-white">
                      Save ₹{savings.toLocaleString('en-IN')} ({kit.discountPercent}% OFF)
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[13px] font-semibold text-gray-500">
                  <span>Inclusive of all taxes</span>
                  <span className="text-gray-300">•</span>
                  {kit.shippingAmount <= 0 ? (
                    <span className="font-bold text-emerald-700 inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5" /> Free Pan-India Shipping
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5" /> Shipping: ₹{Number(kit.shippingAmount).toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
              </div>

              {/* Qty Stepper + Full-Width Action Button */}
              <div className="mb-5 flex flex-col items-stretch gap-3 sm:flex-row">
                <div className="inline-flex h-12 shrink-0 items-center justify-between rounded-xl border border-[#e2e5ea] bg-white px-1.5 sm:w-[140px]">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-800 transition-colors hover:bg-[#0f172a] hover:text-white"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-11 text-center text-base font-extrabold text-gray-900">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(kit.stockQty || 50, q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-sm text-gray-800 transition-colors hover:bg-[#0f172a] hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="h-12 flex-1">
                  {!kit.inStock ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex h-full w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-gray-200 text-base font-bold text-gray-400"
                    >
                      Out of Stock
                    </button>
                  ) : inCart ? (
                    <Link
                      to="/cart"
                      className="inline-flex h-full w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 text-base font-bold text-white shadow-[0_10px_24px_rgba(5,150,105,0.25)] transition-all duration-200 hover:bg-emerald-700"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      <span>View Cart</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={adding}
                      onClick={handleAdd}
                      className="inline-flex h-full w-full items-center justify-center gap-2 rounded-xl bg-[#d62736] text-base font-bold text-white shadow-[0_10px_24px_rgba(214,39,54,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#b91c1c]"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      <span>{adding ? 'Adding...' : 'Add to Cart'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Short Description */}
              {kit.shortDescHtml && (
                <div className="border-t border-gray-200 pt-4 text-[14.5px] leading-relaxed text-gray-600">
                  <div
                    className="space-y-2 [&_ul]:list-disc [&_ul]:pl-5 [&_li]:my-1"
                    dangerouslySetInnerHTML={{ __html: kit.shortDescHtml }}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Section 1: What's Inside the Kit */}
      {(kit.sec1Items?.length > 0 || kit.sec1Heading) && (
        <section className="py-10">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-[#d62736]">
                <Box className="h-3.5 w-3.5" /> Kit Contents
              </span>
              <h2 className="m-0 font-heading text-[clamp(24px,2.5vw,32px)] font-extrabold tracking-tight text-gray-900">
                {kit.sec1Heading || "What's Inside the Kit?"}
              </h2>
            </div>

            {kit.sec1Items?.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {kit.sec1Items.map((it, i) => (
                  <div
                    key={i}
                    className="group flex flex-col rounded-2xl border border-[#e6e8ec] bg-white p-3.5 text-center shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                  >
                    <div className="mb-3 flex h-[130px] w-full items-center justify-center overflow-hidden rounded-xl bg-[#f8fafc] p-2">
                      <img
                        src={assetUrl(it.productKit_Sec1_Image)}
                        alt={it.productKit_Sec1_Image_Alt || ''}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                        }}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p className="m-0 mt-auto text-[13px] font-bold leading-snug text-gray-800">
                      {it.productKit_Sec1_Image_Title}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section 2: Projects You Can Build */}
      {kit.sec2Items?.length > 0 && (
        <section className="border-y border-gray-200 bg-white py-12">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mx-auto mb-9 max-w-2xl text-center">
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-[#d62736]">
                <Wrench className="h-3.5 w-3.5" /> Hands-On Projects
              </span>
              <h2 className="m-0 font-heading text-[clamp(24px,2.5vw,32px)] font-extrabold tracking-tight text-gray-900">
                {kit.sec2Heading || 'Projects You Can Build'}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {kit.sec2Items.map((it, i) => (
                <div
                  key={i}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#e6e8ec] bg-white shadow-[0_6px_22px_rgba(15,23,42,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-red-200 hover:shadow-xl"
                >
                  <div
                    className="relative flex h-[210px] w-full items-center justify-center overflow-hidden p-4"
                    style={{ background: 'radial-gradient(circle at center, #ffffff 0%, #f1f5f9 100%)' }}
                  >
                    <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] px-2.5 py-1 text-[11px] font-extrabold text-white">
                      <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#d62736]" />
                      Project {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="absolute right-3 top-3 z-10 rounded-full border border-red-100 bg-red-50 px-2.5 py-1 text-[10.5px] font-extrabold text-[#d62736]">
                      DIY Build
                    </span>
                    <img
                      src={assetUrl(it.productKit_Sec2_Image)}
                      alt={it.productKit_Sec2_Image_Alt || ''}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                      }}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between border-t border-[#f1f5f9] bg-white p-4 text-center">
                    <h3 className="m-0 text-[15.5px] font-extrabold leading-snug text-gray-900 group-hover:text-[#d62736]">
                      {it.productKit_Sec2_Image_Title}
                    </h3>
                    <div className="mt-2.5 inline-flex items-center justify-center gap-1.5 border-t border-dashed border-gray-100 pt-2 text-[11.5px] font-bold text-gray-500">
                      <Wrench className="h-3 w-3 text-[#d62736]" /> Guided Build Manual
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 3: Learning Ecosystem Expandable Glass Cards */}
      {kit.sec3Items?.length > 0 && (
        <section className="py-12">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mx-auto mb-9 max-w-3xl text-center">
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-[#d62736]">
                <GraduationCap className="h-3.5 w-3.5" /> Learning Ecosystem
              </span>
              <h2 className="m-0 font-heading text-[clamp(24px,2.5vw,32px)] font-extrabold tracking-tight text-gray-900">
                {kit.sec3Heading || 'Courses For Everyone'}
              </h2>
              {kit.sec3Desc && <p className="mb-0 mt-2.5 text-[14.5px] text-gray-600">{kit.sec3Desc}</p>}
            </div>

            <div className="flex flex-col gap-4 lg:flex-row">
              {kit.sec3Items.map((it, idx) => {
                const isActive = activeEco === idx;
                return (
                  <div
                    key={idx}
                    onMouseEnter={() => setActiveEco(idx)}
                    onClick={() => setActiveEco(idx)}
                    className={`relative flex min-h-[320px] cursor-pointer flex-col justify-between overflow-hidden rounded-3xl border border-slate-200 bg-slate-900 p-5 text-white transition-all duration-300 ${
                      isActive ? 'lg:flex-[2]' : 'lg:flex-1'
                    }`}
                  >
                    <img
                      src={assetUrl(it.productKit_Sec3_Image)}
                      alt={it.productKit_Sec3_Image_Alt || ''}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                      }}
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-75"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />
                    <div className="relative z-10 flex items-center justify-between">
                      <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold backdrop-blur-sm">
                        0{idx + 1}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-red-300 backdrop-blur-sm">
                        <Cpu className="h-4 w-4" />
                      </span>
                    </div>

                    <div className="relative z-10 mt-auto rounded-2xl border border-white/20 bg-white/15 p-4 backdrop-blur-md">
                      <h3 className="m-0 font-heading text-base font-extrabold text-white">
                        {it.productKit_Sec3_Image_Title}
                      </h3>
                      {it.productKit_Sec3_Image_Desc && (
                        <p className={`mt-1.5 text-xs text-slate-100 ${isActive ? '' : 'line-clamp-2'}`}>
                          {it.productKit_Sec3_Image_Desc}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Why Choose This Kit */}
      {kit.sec4Items?.length > 0 && (
        <section className="py-12">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mx-auto mb-9 max-w-2xl text-center">
              <h2 className="m-0 font-heading text-[clamp(24px,2.5vw,32px)] font-extrabold tracking-tight text-gray-900">
                {kit.sec4Heading || 'Why Choose This Kit?'}
              </h2>
              {kit.sec4Desc && <p className="mt-2 text-sm text-gray-600">{kit.sec4Desc}</p>}
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {kit.sec4Items.map((it, idx) => (
                <article
                  key={idx}
                  className="flex flex-col overflow-hidden rounded-3xl border border-[#e6e8ec] bg-white p-5 shadow-sm"
                >
                  {it.productKit_Sec4_Image && (
                    <img
                      src={assetUrl(it.productKit_Sec4_Image)}
                      alt={it.productKit_Sec4_Image_Alt || ''}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
                      }}
                      className="mb-4 h-40 w-full rounded-xl bg-slate-50 object-contain p-2"
                    />
                  )}
                  <h3 className="font-heading text-base font-extrabold text-gray-900">
                    {it.productKit_Sec4_Image_Title}
                  </h3>
                  {it.productKit_Sec4_Image_Desc && (
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-600">{it.productKit_Sec4_Image_Desc}</p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 5: Demo Video (centered max-w-4xl when 1 video, matching course_kit.blade.php) */}
      {kit.youtubeVideos?.length > 0 && (
        <section className="py-10">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-[#d62736]">
                <PlayCircle className="h-3.5 w-3.5" /> Video Walkthrough
              </span>
              <h2 className="m-0 font-heading text-[clamp(24px,2.5vw,32px)] font-extrabold tracking-tight text-gray-900">
                {kit.sec5Heading || 'Watch the Demo Video!'}
              </h2>
            </div>

            <div className={kit.youtubeVideos.length === 1 ? 'mx-auto max-w-4xl' : 'grid grid-cols-1 gap-6 md:grid-cols-2'}>
              {kit.youtubeVideos.map((embedUrl, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-[#e6e8ec] bg-white p-3 shadow-[0_8px_24px_rgba(15,23,42,0.06)] sm:p-4"
                >
                  <div className="aspect-video overflow-hidden rounded-xl bg-black">
                    <iframe
                      src={embedUrl}
                      title={`Demo Video ${i + 1}`}
                      className="h-full w-full"
                      allowFullScreen
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Kits Slider */}
      {relatedKits.length > 0 && (
        <KitSliderSection
          badge="Related Kits"
          badgeIcon={<Sparkles className="h-3.5 w-3.5 text-[#d62736]" />}
          titlePrefix="You May Also"
          titleHighlight="Like"
          viewAllLink="/listing"
          kits={relatedKits}
        />
      )}

      {/* Customer Reviews Section (Full Width Score + 5-star Breakdown Bars + Toggle Form) */}
      <section className="pb-4 pt-12">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-amber-800">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Customer Reviews
              </span>
              <h2 className="m-0 font-heading text-[clamp(24px,2.5vw,32px)] font-extrabold tracking-tight text-gray-900">
                Customer <span className="border-b-[3px] border-[#d62736] pb-0.5">Reviews</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setReviewFormOpen((o) => !o)}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0f172a] px-5 text-[13.5px] font-bold text-white transition-colors hover:bg-[#d62736]"
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>Write a Review</span>
            </button>
          </div>

          <div className="mb-6 rounded-3xl border border-[#e6e8ec] bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-7">
            <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
              <div
                className="flex flex-col items-center rounded-2xl border border-amber-200/70 p-6 text-center lg:col-span-4 lg:items-start lg:text-left"
                style={{ background: 'linear-gradient(135deg, #fffbeb 0%, #ffffff 100%)' }}
              >
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-amber-100/80 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                  <Award className="h-3 w-3" /> Overall Score
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="text-[48px] font-extrabold leading-none tracking-tight text-gray-900">
                    {Number(reviewSummary.average || 0).toFixed(1)}
                  </span>
                  <span className="text-base font-bold text-gray-400">/ 5.0</span>
                </div>
                <div className="my-2.5 flex items-center gap-1.5 text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${
                        s <= Math.round(Number(reviewSummary.average || 0))
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-amber-200'
                      }`}
                    />
                  ))}
                </div>
                <p className="m-0 text-[13.5px] font-semibold text-gray-600">
                  Based on <strong className="text-gray-900">{reviewSummary.count}</strong>{' '}
                  {reviewSummary.count === 1 ? 'verified review' : 'verified reviews'}
                </p>
              </div>

              <div className="space-y-3 lg:col-span-8 lg:pl-2">
                {[5, 4, 3, 2, 1].map((star) => {
                  const rowStats = reviewSummary.breakdown?.[star] || { count: 0, pct: 0 };
                  return (
                    <div key={star} className="flex items-center gap-3 text-[13px] font-bold text-gray-700">
                      <span className="inline-flex w-11 shrink-0 items-center gap-1 font-extrabold text-gray-800">
                        {star} <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      </span>
                      <div className="h-3 flex-1 overflow-hidden rounded-full border border-gray-200/60 bg-gray-100">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${rowStats.pct}%`,
                            background: 'linear-gradient(90deg, #f59e0b, #fcc50b)',
                          }}
                        />
                      </div>
                      <span className="w-10 text-right font-bold text-gray-600">{rowStats.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {reviewFormOpen && (
              <div className="mt-6 border-t border-[#eef0f4] pt-6">
                <h3 className="mb-1 text-lg font-extrabold text-gray-900">Share Your Feedback</h3>
                <p className="mb-4 text-[13.5px] text-gray-500">
                  Tell other students &amp; parents about your experience with {kit.name}.
                </p>

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-[13px] font-bold text-gray-700">Your Rating *</label>
                    <div className="inline-flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setRevRating(i)}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e2e5ea] bg-amber-50/70 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-4 w-4 ${
                              i <= revRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="Your Name *"
                      className="h-11 rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3.5 text-sm outline-none focus:border-[#0f172a] focus:bg-white"
                    />
                    <input
                      type="email"
                      value={revEmail}
                      onChange={(e) => setRevEmail(e.target.value)}
                      placeholder="Email (optional)"
                      className="h-11 rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3.5 text-sm outline-none focus:border-[#0f172a] focus:bg-white"
                    />
                    <input
                      type="text"
                      value={revTitle}
                      onChange={(e) => setRevTitle(e.target.value)}
                      placeholder="Review Title (optional)"
                      className="h-11 rounded-xl border border-[#d1d5db] bg-[#f8fafc] px-3.5 text-sm outline-none focus:border-[#0f172a] focus:bg-white"
                    />
                  </div>
                  <textarea
                    rows={3}
                    required
                    value={revText}
                    onChange={(e) => setRevText(e.target.value)}
                    placeholder="Write your review here..."
                    className="w-full rounded-xl border border-[#d1d5db] bg-[#f8fafc] p-3.5 text-sm outline-none focus:border-[#0f172a] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="h-11 rounded-xl bg-[#d62736] px-6 text-sm font-bold text-white hover:bg-[#b91c1c]"
                  >
                    {submittingReview ? 'Submitting...' : 'Submit Review'}
                  </button>
                </form>
              </div>
            )}
          </div>

          {/* Reviews Grid or Empty Dashed Card */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[#cbd5e1] bg-white p-8 text-center shadow-sm md:col-span-2 lg:col-span-3 sm:p-10">
                <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-500">
                  <Star className="h-5 w-5" />
                </span>
                <p className="mb-1 text-lg font-extrabold text-gray-900">No customer reviews yet</p>
                <p className="mb-4 text-[14px] text-gray-500">
                  Be the first maker to share your build experience with {kit.name}.
                </p>
                <button
                  type="button"
                  onClick={() => setReviewFormOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#0f172a] px-5 text-xs font-extrabold text-white transition-colors hover:bg-[#d62736]"
                >
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <span>Write the First Review</span>
                </button>
              </div>
            ) : (
              reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#e6e8ec] bg-white p-5 shadow-sm"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <div>
                        <h4 className="m-0 text-[14.5px] font-extrabold text-gray-900">{rev.name}</h4>
                        <span className="text-xs font-semibold text-gray-400">{rev.createdAt}</span>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-800">
                        {rev.rating}.0 <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      </span>
                    </div>
                    {rev.title && <p className="mb-1.5 text-[14.5px] font-extrabold text-gray-900">{rev.title}</p>}
                    <p className="m-0 text-[13.5px] leading-relaxed text-gray-600">{rev.text}</p>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Product Enquiry / Ask a Question Section (Full Width matching course_kit.blade.php) */}
      <section className="pb-2 pt-10">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="rounded-3xl border border-[#e6e8ec] bg-white p-5 shadow-[0_10px_32px_rgba(15,23,42,0.05)] sm:p-7 lg:p-9">
            <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-9">
              {/* Left Column */}
              <div className="lg:col-span-6">
                <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-[#d62736]">
                  <MessageCircleQuestion className="h-3.5 w-3.5" /> Product Enquiry
                </span>
                <h2 className="m-0 font-heading text-[clamp(22px,2.4vw,30px)] font-extrabold tracking-tight text-gray-900">
                  Ask a <span className="border-b-[3px] border-[#d62736] pb-0.5">Question</span> About This Kit
                </h2>
                <p className="mb-4 mt-2.5 text-[14px] leading-relaxed text-gray-500">
                  Need help checking component compatibility, age suitability, bulk school pricing, or delivery timelines? Ask our STEM kit specialists directly.
                </p>

                <div className="mb-5 flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                    <Zap className="h-3 w-3 text-amber-500" /> Typical reply under 4 hrs
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                    <UserCheck className="h-3 w-3 text-[#d62736]" /> STEM Engineer Support
                  </span>
                </div>

                <div className="space-y-3">
                  {enquiries.length === 0 ? (
                    <div className="flex items-center gap-3.5 rounded-2xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] p-5 text-[13.5px] font-semibold text-gray-600">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-[#d62736]">
                        <HelpCircle className="h-4 w-4" />
                      </span>
                      <span>No questions asked yet for this kit. Use the form on the right to get quick answers!</span>
                    </div>
                  ) : (
                    enquiries.map((q) => (
                      <div key={q.id} className="rounded-2xl border border-[#e6e8ec] bg-[#f8fafc] p-4">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-2 text-[13.5px] font-extrabold text-gray-900">
                            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-red-100 text-xs font-extrabold text-[#d62736]">
                              {(q.name || 'Q')[0].toUpperCase()}
                            </span>
                            {q.name}
                          </span>
                          <span className="text-xs font-semibold text-gray-400">{q.createdAt}</span>
                        </div>
                        <p className="m-0 text-[13.5px] font-bold text-gray-800">
                          <span className="mr-1.5 inline-block rounded bg-gray-200 px-1.5 py-0.5 text-[10px] font-extrabold">Q</span>
                          {q.question}
                        </p>
                        {q.answer ? (
                          <p className="mb-0 mt-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-[13px] font-medium text-emerald-900">
                            <span className="mr-1.5 inline-block rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-extrabold text-white">A</span>
                            {q.answer}
                          </p>
                        ) : (
                          <p className="mb-0 mt-2 inline-flex items-center gap-1 text-xs font-bold text-amber-700">
                            <Clock className="h-3 w-3" /> Question received — our team will reply via email shortly.
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Right Column Dark Navy Header Card */}
              <div className="overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.06)] lg:col-span-6">
                <div
                  className="flex items-center justify-between px-6 py-4 text-white"
                  style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}
                >
                  <div>
                    <h3 className="m-0 text-base font-extrabold text-white">Send Product Enquiry</h3>
                    <p className="mb-0 mt-0.5 text-xs text-slate-300">We typically respond within a few business hours.</p>
                  </div>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-amber-300">
                    <Headset className="h-5 w-5" />
                  </span>
                </div>

                <div className="p-5 sm:p-6">
                  <form onSubmit={handleEnquirySubmit} className="space-y-4">
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-[13px] font-bold text-gray-700">
                          Full Name <span className="text-[#d62736]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={enqName}
                          onChange={(e) => setEnqName(e.target.value)}
                          placeholder="Enter your name"
                          className="h-11 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3.5 text-sm text-gray-900 outline-none focus:border-[#0f172a] focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[13px] font-bold text-gray-700">Phone (optional)</label>
                        <input
                          type="tel"
                          value={enqPhone}
                          onChange={(e) => setEnqPhone(e.target.value)}
                          placeholder="+91 98XXXXXXXX"
                          className="h-11 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3.5 text-sm text-gray-900 outline-none focus:border-[#0f172a] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[13px] font-bold text-gray-700">
                        Email Address <span className="text-[#d62736]">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={enqEmail}
                        onChange={(e) => setEnqEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="h-11 w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] px-3.5 text-sm text-gray-900 outline-none focus:border-[#0f172a] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-[13px] font-bold text-gray-700">
                        Your Question / Enquiry <span className="text-[#d62736]">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={enqQuestion}
                        onChange={(e) => setEnqQuestion(e.target.value)}
                        placeholder="Ask about compatibility, included parts, bulk school orders, or projects..."
                        className="w-full rounded-xl border border-[#cbd5e1] bg-[#f8fafc] p-3.5 text-sm text-gray-900 outline-none focus:border-[#0f172a] focus:bg-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submittingEnq}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#dc2626] text-sm font-extrabold text-white shadow-[0_8px_20px_rgba(220,38,38,0.24)] transition-all hover:-translate-y-0.5 hover:bg-[#b91c1c]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{submittingEnq ? 'Submitting...' : 'Submit Enquiry Question'}</span>
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      {faqs.length > 0 && (
        <section className="pb-4 pt-10">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <div className="mb-8 text-center">
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-200/70 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.06em] text-gray-800">
                <HelpCircle className="h-3.5 w-3.5" /> Got Questions?
              </span>
              <h2 className="m-0 font-heading text-[clamp(24px,2.5vw,32px)] font-extrabold tracking-tight text-gray-900">
                FAQs on {kit.name}
              </h2>
            </div>

            <div className="space-y-3">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={faq.id}
                    className={`overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
                      isOpen
                        ? 'border-[#d62736]/40 shadow-[0_10px_24px_rgba(15,23,42,0.06)]'
                        : 'border-[#e6e8ec]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className={`text-base font-bold leading-snug ${isOpen ? 'text-[#d62736]' : 'text-gray-900'}`}>
                        {faq.question}
                      </span>
                      <span
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm transition-all ${
                          isOpen ? 'rotate-180 bg-[#d62736] text-white' : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        <ChevronDown className="h-4 w-4" />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="border-t border-gray-100 px-5 pb-5 pt-3 text-[14.5px] leading-relaxed text-gray-600">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
