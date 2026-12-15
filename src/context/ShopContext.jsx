import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearAllTokens,
  COUPON_STORAGE_KEY,
  getAuthToken,
  getViLabAuthToken,
  shopApi,
} from '../api/shopApi';

const ShopContext = createContext(null);

const EMPTY_CART = {
  items: [],
  cartCount: 0,
  totalQuantity: 0,
  subtotal: 0,
  shippingAmount: 0,
  discount: 0,
  total: 0,
  coupon: null,
};

const MEGA_CATEGORY_DEFS = [
  {
    slug: 'all',
    label: 'All Kits',
    subtitle: 'Explore our full hardware & robotics catalog',
    icon: 'fa-solid fa-cubes',
    url: '/listing',
  },
  {
    slug: 'robotics',
    label: 'Robotics',
    subtitle: 'DIY smart cars, bots & mechanical kits',
    icon: 'fa-solid fa-robot',
    url: '/listing?category=robotics',
  },
  {
    slug: 'electronics',
    label: 'Electronics',
    subtitle: 'Boards, drivers, shields & circuit modules',
    icon: 'fa-solid fa-microchip',
    url: '/listing?category=electronics',
  },
  {
    slug: 'motors',
    label: 'Motors',
    subtitle: 'BO motors, servos, drivers & actuators',
    icon: 'fa-solid fa-gears',
    url: '/listing?category=motors',
  },
  {
    slug: 'sensors',
    label: 'Sensors',
    subtitle: 'Ultrasonic, IR, gas, moisture & sound sensors',
    icon: 'fa-solid fa-wave-square',
    url: '/listing?category=sensors',
  },
  {
    slug: 'wheels',
    label: 'Wheels',
    subtitle: 'Chassis wheels, propellers & rollers',
    icon: 'fa-solid fa-circle-dot',
    url: '/listing?category=wheels',
  },
  {
    slug: 'deals',
    label: 'Top Deals',
    subtitle: 'Highest discounts on STEM & DIY kits',
    icon: 'fa-solid fa-tags',
    url: '/listing?sort=discount',
  },
];

function buildCategoriesMenu(res = {}) {
  const apiCats = Array.isArray(res.categories) ? res.categories : [];
  const bySlug = Object.fromEntries(apiCats.map((c) => [c.slug, c]));
  const topDeals = Array.isArray(res.topDeals) ? res.topDeals : [];
  const allCount = res.totalKits ?? bySlug.all?.count ?? 0;

  return MEGA_CATEGORY_DEFS.map((def) => {
    if (def.slug === 'deals') {
      return {
        ...def,
        count: allCount,
        previewKits: topDeals.slice(0, 6),
      };
    }
    const found = bySlug[def.slug];
    return {
      ...def,
      image: found?.image,
      count: found?.count ?? 0,
      previewKits: Array.isArray(found?.previewKits) ? found.previewKits.slice(0, 6) : [],
    };
  });
}

export function ShopProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [cart, setCart] = useState(EMPTY_CART);
  const [couponCode, setCouponCode] = useState(() => localStorage.getItem(COUPON_STORAGE_KEY) || '');
  const [categoriesMenu, setCategoriesMenu] = useState(() => buildCategoriesMenu());
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login', pendingAction: null });
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const refreshCart = useCallback(
    async (explicitCoupon) => {
      const token = getAuthToken();
      if (!token) {
        setCart(EMPTY_CART);
        return EMPTY_CART;
      }
      const code = explicitCoupon !== undefined ? explicitCoupon : couponCode;
      try {
        const data = await shopApi.getCart(code);
        setCart(data);
        return data;
      } catch {
        setCart(EMPTY_CART);
        return EMPTY_CART;
      }
    },
    [couponCode]
  );

  useEffect(() => {
    shopApi
      .getHome()
      .then((res) => {
        setCategoriesMenu(buildCategoriesMenu(res));
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const hasSession = getViLabAuthToken() || getAuthToken();
    if (!hasSession) {
      setAuthReady(true);
      return;
    }

    shopApi
      .me()
      .then(async (meRes) => {
        setUser(meRes.user);
        if (getAuthToken()) {
          const cartRes = await shopApi.getCart(couponCode).catch(() => EMPTY_CART);
          setCart(cartRes);
        }
      })
      .catch(() => {
        clearAllTokens();
        setUser(null);
        setCart(EMPTY_CART);
      })
      .finally(() => setAuthReady(true));
  }, []); // run once on mount

  const openAuthModal = useCallback((mode = 'login', pendingAction = null) => {
    setAuthModal({ open: true, mode, pendingAction });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal({ open: false, mode: 'login', pendingAction: null });
  }, []);

  const handleAuthSuccess = useCallback(
    async (authPayload) => {
      setUser(authPayload.user);
      const pending = authModal.pendingAction;
      closeAuthModal();
      showToast(`Welcome, ${authPayload.user.name}!`);

      if (typeof pending === 'function') {
        await pending();
      } else {
        await refreshCart();
      }
    },
    [authModal.pendingAction, closeAuthModal, refreshCart, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await shopApi.logout();
    } catch {
      clearAllTokens();
    }
    localStorage.removeItem(COUPON_STORAGE_KEY);
    setCouponCode('');
    setUser(null);
    setCart(EMPTY_CART);
    showToast('Signed out successfully', 'info');
  }, [showToast]);

  const addToCart = useCallback(
    async (productId, quantity = 1) => {
      if (!getAuthToken() && !getViLabAuthToken()) {
        openAuthModal('login', async () => {
          try {
            const res = await shopApi.addToCart({ productId, quantity, couponCode });
            setCart(res);
            showToast('Kit added to your cart!');
          } catch (err) {
            showToast(err.message, 'error');
          }
        });
        return false;
      }

      try {
        const res = await shopApi.addToCart({ productId, quantity, couponCode });
        setCart(res);
        showToast('Kit added to your cart!');
        return true;
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
    },
    [couponCode, openAuthModal, showToast]
  );

  const updateCartQuantity = useCallback(
    async (cartId, quantity) => {
      try {
        const res = await shopApi.updateCartItem(cartId, { quantity, couponCode });
        setCart(res);
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [couponCode, showToast]
  );

  const removeCartItem = useCallback(
    async (cartId) => {
      try {
        const res = await shopApi.removeCartItem(cartId, couponCode);
        setCart(res);
        showToast('Item removed from cart', 'info');
      } catch (err) {
        showToast(err.message, 'error');
      }
    },
    [couponCode, showToast]
  );

  const clearCart = useCallback(async () => {
    try {
      const res = await shopApi.clearCart();
      setCart(res);
      localStorage.removeItem(COUPON_STORAGE_KEY);
      setCouponCode('');
      showToast('Cart cleared', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [showToast]);

  const applyCoupon = useCallback(
    async (code) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return false;
      try {
        const res = await shopApi.applyCoupon(normalized);
        setCouponCode(normalized);
        localStorage.setItem(COUPON_STORAGE_KEY, normalized);
        setCart(res.cart);
        showToast(res.message || 'Coupon applied!');
        return true;
      } catch (err) {
        showToast(err.message, 'error');
        return false;
      }
    },
    [showToast]
  );

  const removeCoupon = useCallback(async () => {
    setCouponCode('');
    localStorage.removeItem(COUPON_STORAGE_KEY);
    await refreshCart('');
    showToast('Coupon removed', 'info');
  }, [refreshCart, showToast]);

  const isInCart = useCallback(
    (productId) => cart.items.some((item) => item.productId === productId),
    [cart.items]
  );

  return (
    <ShopContext.Provider
      value={{
        user,
        authReady,
        cart,
        couponCode,
        categoriesMenu,
        authModal,
        toast,
        openAuthModal,
        closeAuthModal,
        handleAuthSuccess,
        logout,
        addToCart,
        updateCartQuantity,
        removeCartItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        refreshCart,
        isInCart,
        showToast,
      }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[9999] max-w-sm animate-fade-in">
          <div
            className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${
              toast.type === 'error'
                ? 'bg-red-600'
                : toast.type === 'info'
                ? 'bg-slate-800'
                : 'bg-emerald-600'
            }`}
          >
            <i
              className={`fa-solid ${
                toast.type === 'error'
                  ? 'fa-circle-exclamation'
                  : toast.type === 'info'
                  ? 'fa-circle-info'
                  : 'fa-circle-check'
              }`}
            />
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop must be used inside ShopProvider');
  }
  return ctx;
}
