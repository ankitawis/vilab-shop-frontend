import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, ShoppingCart, Zap } from 'lucide-react';
import { assetUrl } from '../api/shopApi';
import { useShop } from '../context/ShopContext';

export default function KitCard({ kit }) {
  const { addToCart, isInCart } = useShop();
  const [imgIdx, setImgIdx] = useState(0);
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();

  const images = kit.images?.length ? kit.images : [kit.primaryImage];
  const currentImg = assetUrl(images[imgIdx] || kit.primaryImage);
  const inCart = isInCart(kit.id);

  const handleAdd = async () => {
    if (!kit.inStock || adding) return;
    if (inCart) {
      navigate('/cart');
      return;
    }
    setAdding(true);
    await addToCart(kit.id, 1);
    setAdding(false);
  };

  const categoryText =
    kit.categories && kit.categories.length > 0
      ? kit.categories
          .slice(0, 2)
          .map((c) => c.charAt(0).toUpperCase() + c.slice(1))
          .join(' • ')
      : 'STEM Kit';

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_12px_rgba(15,23,42,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg">
      {/* Image Stage */}
      <div className="relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-b from-slate-50 to-white p-4">
        {/* Top-left Skill Badge */}
        <span className="absolute left-3 top-3 z-10 inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
          <Zap className="h-3 w-3 text-[#f43f5e]" />
          <span>{kit.skillLevel || 'Beginner'}</span>
        </span>

        {!kit.inStock && (
          <span className="absolute right-3 top-3 z-10 rounded-md bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
            Out of Stock
          </span>
        )}

        <Link to={`/store/${kit.sku}`} className="flex h-full w-full items-center justify-center">
          <img
            src={currentImg}
            alt={kit.imageAlt || kit.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = assetUrl('/assets/images/carousel-image-1.jpg');
            }}
            className="max-h-40 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        {/* Multi-image dots */}
        {images.length > 1 && (
          <div className="absolute bottom-2 right-3 flex items-center gap-1 rounded-full bg-white/90 px-2 py-1 shadow-sm">
            {images.slice(0, 5).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Photo ${idx + 1}`}
                onClick={() => setImgIdx(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  imgIdx === idx ? 'w-4 bg-[#d62736]' : 'w-1.5 bg-slate-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Signature ViLab Red Category Strip */}
      <div className="flex items-center justify-between bg-[#d62736] px-3.5 py-1.5 text-[11px] font-bold text-white">
        <span className="truncate">{categoryText}</span>
        <span className="ml-2 shrink-0 rounded bg-slate-900 px-2 py-0.5 text-[10px] font-semibold text-white">
          {images.length > 1 ? `${images.length} Photos` : 'DIY Kit'}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <Link to={`/store/${kit.sku}`}>
            <h3 className="line-clamp-2 font-heading text-[15px] font-bold leading-snug text-slate-900 transition group-hover:text-[#d62736]">
              {kit.name}
            </h3>
          </Link>
          {kit.shortDesc && (
            <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500">
              {kit.shortDesc}
            </p>
          )}
        </div>

        <div className="mt-4">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-lg font-extrabold text-slate-900">
              ₹{Number(kit.price).toLocaleString('en-IN')}
            </span>
            {kit.compareAtPrice > kit.price && (
              <span className="text-xs font-medium text-slate-400 line-through">
                ₹{Number(kit.compareAtPrice).toLocaleString('en-IN')}
              </span>
            )}
            {kit.discountPercent > 0 && (
              <span className="text-xs font-bold text-emerald-600">{kit.discountPercent}% off</span>
            )}
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              disabled={!kit.inStock || adding}
              onClick={handleAdd}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                !kit.inStock
                  ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                  : inCart
                  ? 'border border-emerald-600 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-[#171e2c] text-white hover:bg-slate-800'
              }`}
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>
                {adding
                  ? 'Adding...'
                  : !kit.inStock
                  ? 'Out of Stock'
                  : inCart
                  ? 'View Cart'
                  : 'Add To Cart'}
              </span>
            </button>

            <Link
              to={`/store/${kit.sku}`}
              aria-label={`View ${kit.name}`}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-[#d62736] hover:text-[#d62736]"
            >
              <Eye className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
