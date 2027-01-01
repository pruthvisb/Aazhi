import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_PRODUCTS, CATEGORIES_DATA, ANNOUNCEMENTS_LIST } from '../data/products';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid = (val) => typeof val === 'string' && UUID_RE.test(val);

function mapProductFromDb(row) {
  const gallery = Array.isArray(row.gallery) && row.gallery.length > 0
    ? row.gallery
    : [row.primary_image, row.secondary_image].filter(Boolean);
  const price = Number(row.price) || 0;
  const originalPrice = row.original_price != null ? Number(row.original_price) : null;
  const discountPercent = originalPrice && originalPrice > price
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;
  const stockQuantity = typeof row.stock_quantity === 'number' ? row.stock_quantity : 0;
  return {
    id: row.slug || row.id,
    dbId: row.id,
    slug: row.slug || row.id,
    sku: row.sku || '',
    name: row.name || '',
    subtitle: row.subtitle || '',
    description: row.description || '',
    category: row.category || 'Necklaces',
    subCategory: row.sub_category || '',
    collection: row.collection || 'New Arrivals',
    price,
    originalPrice,
    discountPercent,
    metal: row.metal || 'Gold-Tone Finish',
    purity: row.purity || 'Confirm Material',
    stone: row.stone || '',
    weight: row.weight || '',
    dimensions: row.dimensions || '',
    occasion: row.occasion || '',
    style: row.style || '',
    badge: row.badge || '',
    stockQuantity,
    inStock: typeof row.in_stock === 'boolean' ? row.in_stock : stockQuantity > 0,
    primaryImage: row.primary_image || gallery[0] || '/assets/logo_emerald.jpg',
    secondaryImage: row.secondary_image || gallery[1] || row.primary_image || '/assets/logo_emerald.jpg',
    gallery: gallery.length > 0 ? gallery : ['/assets/logo_emerald.jpg'],
    variants: Array.isArray(row.variants) ? row.variants : []
  };
}

function mapProductToDb(p) {
  const baseSlug = (p.slug || p.id || p.name || `aazhi-${Date.now()}`)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const slug = baseSlug || `aazhi-${Date.now()}`;
  const sku = (p.sku || `AZH-${Math.floor(1000 + Math.random() * 9000)}`).trim().toUpperCase();
  const stockQuantity = typeof p.stockQuantity === 'number'
    ? Math.max(0, p.stockQuantity)
    : (p.inStock === false ? 0 : 10);
  return {
    slug,
    sku,
    name: (p.name || '').trim(),
    subtitle: p.subtitle || null,
    description: p.description || null,
    category: p.category || 'Necklaces',
    sub_category: p.subCategory || null,
    collection: p.collection || 'New Arrivals',
    price: Number(p.price) || 0,
    original_price: p.originalPrice != null && p.originalPrice !== '' ? Number(p.originalPrice) : null,
    metal: p.metal || null,
    purity: p.purity || null,
    stone: p.stone || null,
    weight: p.weight || null,
    dimensions: p.dimensions || null,
    occasion: p.occasion || null,
    style: p.style || null,
    badge: p.badge || null,
    stock_quantity: stockQuantity,
    primary_image: p.primaryImage || null,
    secondary_image: p.secondaryImage || null,
    gallery: Array.isArray(p.gallery) ? p.gallery : [p.primaryImage, p.secondaryImage].filter(Boolean),
    variants: Array.isArray(p.variants) ? p.variants : [],
    updated_at: new Date().toISOString()
  };
}

function mapCouponFromDb(row) {
  return {
    id: row.id,
    dbId: row.id,
    code: row.code,
    type: row.type,
    value: Number(row.value) || 0,
    minOrder: Number(row.min_order) || 0,
    expiry: row.expiry || '',
    active: Boolean(row.active)
  };
}

function mapSupabaseUser(sbUser) {
  if (!sbUser) return null;
  const meta = sbUser.user_metadata || {};
  return {
    id: sbUser.id,
    handle: meta.handle || '',
    name: meta.full_name || meta.name || sbUser.email?.split('@')[0] || 'Aazhi Member',
    email: sbUser.email || '',
    phone: meta.phone || sbUser.phone || '',
    role: sbUser.app_metadata?.role || 'customer',
    addresses: meta.addresses || [],
    paymentPreferences: meta.paymentPreferences || { defaultMethod: 'upi', upiId: '' }
  };
}

const StoreContext = createContext();

const DEFAULT_CATALOG_FILTERS = {
  category: 'All',
  collection: 'All',
  metal: 'All',
  occasion: 'All',
  minPrice: 0,
  maxPrice: 15000,
  sort: 'featured',
  searchQuery: '',
  inStockOnly: false
};

const VIEW_PATHS = {
  home: '/',
  catalog: '/catalog',
  about: '/about',
  checkout: '/checkout',
  auth: '/auth',
  account: '/account',
  admin: '/admin',
  'policy-shipping': '/shipping-policy',
  'policy-returns': '/returns-policy',
  'policy-privacy': '/privacy-policy',
  'policy-terms': '/terms',
  contact: '/contact'
};

function buildUrlForRoute(view, productId, filters) {
  if (view === 'product-detail' && productId) {
    return `/product/${encodeURIComponent(productId)}`;
  }
  if (view === 'catalog') {
    const params = new URLSearchParams();
    if (filters?.category && filters.category !== 'All') params.set('category', filters.category);
    if (filters?.collection && filters.collection !== 'All') params.set('collection', filters.collection);
    if (filters?.searchQuery?.trim()) params.set('q', filters.searchQuery.trim());
    const qs = params.toString();
    return qs ? `/catalog?${qs}` : '/catalog';
  }
  return VIEW_PATHS[view] || '/';
}

function parseRouteFromLocation() {
  if (typeof window === 'undefined') {
    return { view: 'home', productId: INITIAL_PRODUCTS[0].id, filters: DEFAULT_CATALOG_FILTERS };
  }
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);

  if (path.startsWith('/product/')) {
    const slug = decodeURIComponent(path.slice('/product/'.length));
    if (slug) {
      return { view: 'product-detail', productId: slug, filters: DEFAULT_CATALOG_FILTERS };
    }
  }

  const matched = Object.entries(VIEW_PATHS).find(([, p]) => p === path);
  const view = matched ? matched[0] : 'home';

  const filters = {
    ...DEFAULT_CATALOG_FILTERS,
    category: params.get('category') || 'All',
    collection: params.get('collection') || 'All',
    searchQuery: params.get('q') || ''
  };

  return { view, productId: INITIAL_PRODUCTS[0].id, filters };
}

export function StoreProvider({ children }) {
  // Navigation Routing State (hydrated from current URL so refresh & Back/Forward work)
  const initialRoute = React.useMemo(() => parseRouteFromLocation(), []);
  const [activeView, setActiveView] = useState(initialRoute.view);
  const [selectedProductId, setSelectedProductId] = useState(initialRoute.productId);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const navDepthRef = React.useRef(0);

  // Products & Categories (Stateful for Admin mutations)
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_inventory_v2');
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [announcements, setAnnouncements] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_announcements');
      return saved ? JSON.parse(saved) : ANNOUNCEMENTS_LIST;
    } catch {
      return ANNOUNCEMENTS_LIST;
    }
  });

  // Cart State
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_cart_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Wishlist State
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_wishlist_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // User Authentication & Profile (hydrated from Supabase Auth)
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);

  // Orders History (loaded strictly for the signed-in user from Supabase)
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Catalog Filters State
  const [catalogFilters, setCatalogFilters] = useState(initialRoute.filters);

  // Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [toast, setToast] = useState(null);

  // Admin-managed Coupons
  const [coupons, setCoupons] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_coupons_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Authorized Admin check (email + optional app_metadata.role === 'admin')
  const configuredAdminEmail = (import.meta.env.VITE_ADMIN_EMAIL || 'rpriya30112007@gmail.com').trim().toLowerCase();
  const isAdmin = Boolean(
    user && (
      user.role === 'admin' ||
      (user.email || '').trim().toLowerCase() === configuredAdminEmail
    )
  );

  // Listen to Supabase Auth session changes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      setUser(session?.user ? mapSupabaseUser(session.user) : null);
      setAuthLoading(false);
    }).catch(() => {
      if (active) setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ? mapSupabaseUser(session.user) : null);
      setAuthLoading(false);
    });

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  // Fetch products & announcements from Supabase (graceful fallback to defaults if tables not yet created)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;

    supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!cancelled && !error && Array.isArray(data) && data.length > 0) {
          setProducts(data.map(mapProductFromDb));
        }
      })
      .catch(() => {});

    supabase
      .from('announcements')
      .select('text')
      .eq('active', true)
      .order('sort_order', { ascending: true })
      .then(({ data, error }) => {
        if (!cancelled && !error && Array.isArray(data) && data.length > 0) {
          setAnnouncements(data.map((r) => r.text).filter(Boolean));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  // Fetch coupons from Supabase (all for admin, active-only for customers)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let cancelled = false;
    let query = supabase.from('coupons').select('*').order('created_at', { ascending: false });
    if (!isAdmin) query = query.eq('active', true);

    query
      .then(({ data, error }) => {
        if (!cancelled && !error && Array.isArray(data)) {
          setCoupons(data.map(mapCouponFromDb));
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  // Fetch authenticated user's wishlist from Supabase
  useEffect(() => {
    if (!user?.id || !isSupabaseConfigured || !supabase) return;
    let cancelled = false;

    supabase
      .from('wishlist_items')
      .select('product_id, products(slug)')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (!cancelled && !error && Array.isArray(data) && data.length > 0) {
          const ids = data.map((row) => row.products?.slug || row.product_id).filter(Boolean);
          setWishlist(ids);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Fetch orders from Supabase (all orders for authorized admin; own orders for customers)
  useEffect(() => {
    if (!user?.id) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    let cancelled = false;
    setOrdersLoading(true);

    let query = supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (!isAdmin) {
      query = query.eq('user_id', user.id);
    }

    query
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error || !Array.isArray(data)) {
          setOrders([]);
        } else {
          const mapped = data.map((row) => ({
            dbId: row.id,
            orderId: row.order_number || row.id,
            customer: row.customer_name || '',
            email: row.customer_email || '',
            phone: row.customer_phone || '',
            date: new Date(row.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            }),
            status: row.order_status || 'Placed',
            paymentStatus: row.payment_status || 'pending',
            paymentId: row.razorpay_payment_id || '',
            trackingNumber: row.tracking_number || 'Pending Dispatch',
            subtotal: Number(row.subtotal) || 0,
            discount: Number(row.discount) || 0,
            shipping: Number(row.shipping_fee) || 0,
            total: Number(row.total) || 0,
            paymentMethod: row.payment_method || 'UPI',
            address: row.shipping_address || {},
            items: (row.order_items || []).map((item) => ({
              quantity: item.quantity,
              price: Number(item.unit_price) || 0,
              variant: item.variant || {},
              product: {
                id: item.product_id || item.sku || item.id,
                name: item.product_name,
                price: Number(item.unit_price) || 0,
                primaryImage: '/assets/logo_emerald.jpg',
                metal: item.variant?.metal || ''
              }
            }))
          }));
          setOrders(mapped);
        }
        setOrdersLoading(false);
      })
      .catch(() => {
        if (!cancelled) {
          setOrders([]);
          setOrdersLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user?.id, isAdmin]);

  // Sync catalog/cart/wishlist/coupons state to LocalStorage (never mock/global orders)
  useEffect(() => {
    try {
      localStorage.setItem('aazhi_inventory_v2', JSON.stringify(products));
      localStorage.setItem('aazhi_cart_v2', JSON.stringify(cart));
      localStorage.setItem('aazhi_wishlist_v2', JSON.stringify(wishlist));
      localStorage.setItem('aazhi_announcements', JSON.stringify(announcements));
      localStorage.setItem('aazhi_coupons_v1', JSON.stringify(coupons));
    } catch (e) {
      console.warn('Storage sync issue', e);
    }
  }, [products, cart, wishlist, announcements, coupons]);

  // Toast notifier
  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3800);
  };

  // Keep browser/phone Back & Forward buttons synced with SPA views
  useEffect(() => {
    const initialUrl = buildUrlForRoute(initialRoute.view, initialRoute.productId, initialRoute.filters);
    navDepthRef.current = 0;
    window.history.replaceState(
      { view: initialRoute.view, productId: initialRoute.productId, filters: initialRoute.filters, depth: 0 },
      '',
      initialUrl
    );

    const onPopState = (event) => {
      const state = event.state;
      navDepthRef.current = typeof state?.depth === 'number' ? state.depth : 0;
      const route = state?.view
        ? {
            view: state.view,
            productId: state.productId || INITIAL_PRODUCTS[0].id,
            filters: state.filters || DEFAULT_CATALOG_FILTERS
          }
        : parseRouteFromLocation();

      setIsSearchOpen(false);
      setIsCartOpen(false);
      setQuickViewProduct(null);
      setSelectedProductId(route.productId);
      setCatalogFilters(route.filters);
      setActiveView(route.view);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [initialRoute]);

  // Navigation Helper (pushes real history entry so Android/iPhone Back works natively)
  const navigate = (view, productId = null, filterUpdate = null, options = {}) => {
    const nextProductId = productId || selectedProductId;
    const nextFilters = filterUpdate ? { ...catalogFilters, ...filterUpdate } : catalogFilters;

    if (productId) setSelectedProductId(productId);
    if (filterUpdate) setCatalogFilters(nextFilters);
    setIsSearchOpen(false);
    setIsCartOpen(false);
    setQuickViewProduct(null);
    setActiveView(view);

    const nextUrl = buildUrlForRoute(view, nextProductId, nextFilters);
    const currentUrl = window.location.pathname + window.location.search;

    if (options.replace) {
      window.history.replaceState(
        { view, productId: nextProductId, filters: nextFilters, depth: navDepthRef.current },
        '',
        nextUrl
      );
    } else if (nextUrl !== currentUrl) {
      const nextDepth = navDepthRef.current + 1;
      navDepthRef.current = nextDepth;
      window.history.pushState(
        { view, productId: nextProductId, filters: nextFilters, depth: nextDepth },
        '',
        nextUrl
      );
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = (fallbackView = 'catalog') => {
    if (navDepthRef.current > 0) {
      window.history.back();
    } else {
      navigate(fallbackView);
    }
  };

  // Cart Calculations (no free-shipping offer or bulk/multi-order discount currently active)
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeShippingThreshold = 0;
  const amountToFreeShipping = 0;
  const shippingFee = 0; // Calculated by location; not waived by order value or order count

  // Coupon Discount (reads admin-managed coupons)
  let discountAmount = 0;
  const activeCouponObj = appliedCoupon
    ? coupons.find((c) => c.code === appliedCoupon && c.active)
    : null;
  if (activeCouponObj && subtotal >= (Number(activeCouponObj.minOrder) || 0)) {
    if (activeCouponObj.type === 'percent') {
      discountAmount = Math.round(subtotal * (Number(activeCouponObj.value) / 100));
    } else {
      discountAmount = Math.min(subtotal, Number(activeCouponObj.value) || 0);
    }
  }
  const orderTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  // Stock Helpers (enforces admin-configured stockQuantity across cart & checkout)
  const getProductStock = (productOrId) => {
    const id = typeof productOrId === 'string' ? productOrId : productOrId?.id;
    const live = products.find((p) => p.id === id) || (typeof productOrId === 'object' ? productOrId : null);
    if (!live) return 0;
    if (typeof live.stockQuantity === 'number' && !Number.isNaN(live.stockQuantity)) {
      return Math.max(0, live.stockQuantity);
    }
    if (live.inStock === false) return 0;
    return null; // Admin has not set an explicit quantity cap yet
  };

  const getProductQtyInCart = (productId) =>
    cart
      .filter((item) => item.product.id === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  // Cart Actions (strictly clamped to admin stockQuantity)
  const addToCart = (product, quantity = 1, variant = { metal: 'Gold-Tone Finish' }) => {
    const liveProduct = products.find((p) => p.id === product.id) || product;
    const maxStock = getProductStock(liveProduct);
    const qtyInCart = getProductQtyInCart(liveProduct.id);

    if (maxStock === 0) {
      showToast(`Sorry, ${liveProduct.name} is currently out of stock.`);
      return false;
    }

    let qtyToAdd = quantity;
    if (maxStock !== null && qtyInCart + quantity > maxStock) {
      const remaining = maxStock - qtyInCart;
      if (remaining <= 0) {
        showToast(`Only ${maxStock} in stock for ${liveProduct.name} — maximum quantity is already in your bag.`);
        return false;
      }
      qtyToAdd = remaining;
      showToast(`Added the last ${remaining} available (${maxStock} in stock).`);
    } else {
      showToast(`Added ${liveProduct.name} to your Shopping Bag.`);
    }

    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.product.id === liveProduct.id && item.variant?.metal === variant?.metal
      );
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          product: liveProduct,
          quantity: next[existingIdx].quantity + qtyToAdd
        };
        return next;
      }
      return [
        ...prev,
        {
          cartItemId: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          product: liveProduct,
          quantity: qtyToAdd,
          variant
        }
      ];
    });
    setIsCartOpen(true);
    return true;
  };

  const removeFromCart = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    showToast('Item removed from your Shopping Bag.');
  };

  const updateQuantity = (cartItemId, delta) => {
    const targetItem = cart.find((item) => item.cartItemId === cartItemId);
    if (!targetItem) return;

    if (delta > 0) {
      const maxStock = getProductStock(targetItem.product.id);
      const totalForSku = getProductQtyInCart(targetItem.product.id);
      if (maxStock !== null && totalForSku + delta > maxStock) {
        showToast(`Only ${maxStock} available in stock for ${targetItem.product.name}.`);
        return;
      }
    }

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.cartItemId === cartItemId) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: nextQty } : null;
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const clearCart = () => setCart([]);

  const applyCoupon = (code) => {
    const cleanCode = code.trim().toUpperCase();
    const match = coupons.find((c) => c.code === cleanCode && c.active);
    if (!match) {
      showToast('Invalid or inactive coupon code.');
      return { success: false, error: 'Invalid Coupon' };
    }
    if (match.expiry && new Date(match.expiry) < new Date()) {
      showToast(`Coupon ${cleanCode} has expired.`);
      return { success: false, error: 'Expired Coupon' };
    }
    if (subtotal < (Number(match.minOrder) || 0)) {
      showToast(`Minimum order of ₹${Number(match.minOrder).toLocaleString('en-IN')} required for ${cleanCode}.`);
      return { success: false, error: 'Minimum Order Not Met' };
    }
    setAppliedCoupon(cleanCode);
    showToast(`Coupon code ${cleanCode} applied successfully!`);
    return { success: true };
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed.');
  };

  // Wishlist Actions (synced to Supabase when signed in and product exists in DB)
  const toggleWishlist = (productId) => {
    const removing = wishlist.includes(productId);
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        showToast('Removed from your Private Wishlist.');
        return prev.filter((id) => id !== productId);
      }
      showToast('Saved to your Private Wishlist.');
      return [...prev, productId];
    });

    if (user?.id && isSupabaseConfigured && supabase) {
      const target = products.find((p) => p.id === productId);
      const dbProductId = target?.dbId || (isUuid(productId) ? productId : null);
      if (dbProductId) {
        if (removing) {
          supabase
            .from('wishlist_items')
            .delete()
            .eq('user_id', user.id)
            .eq('product_id', dbProductId)
            .then(() => {})
            .catch(() => {});
        } else {
          supabase
            .from('wishlist_items')
            .upsert({ user_id: user.id, product_id: dbProductId }, { onConflict: 'user_id,product_id' })
            .then(() => {})
            .catch(() => {});
        }
      }
    }
  };

  const isInWishlist = (productId) => wishlist.includes(productId);

  // Storage Image Upload Helper (Admin uploads to Supabase Storage bucket 'product-images')
  const uploadProductImage = async (file) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Supabase is not configured.' };
    }
    const rawExt = (file.name?.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const safeExt = rawExt || 'jpg';
    const filePath = `products/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${safeExt}`;
    const { error } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, { cacheControl: '31536000', upsert: false });
    if (error) return { error: error.message };
    const { data } = supabase.storage.from('product-images').getPublicUrl(filePath);
    return { url: data?.publicUrl };
  };

  // Order Placement (requires signed-in Auth user; validates & decrements stock via create_store_order RPC)
  const placeOrder = async (orderData) => {
    if (!user?.id) {
      const msg = 'Please sign in to place an order.';
      showToast(msg);
      return { error: msg };
    }

    // 1. Validate live stock quantities per SKU before placing order
    const qtyByProductId = {};
    for (const item of cart) {
      const pid = item.product.id;
      qtyByProductId[pid] = (qtyByProductId[pid] || 0) + item.quantity;
    }
    for (const [pid, requestedQty] of Object.entries(qtyByProductId)) {
      const liveProduct = products.find((p) => p.id === pid);
      if (!liveProduct) continue;
      const maxStock = getProductStock(liveProduct);
      if (maxStock === 0) {
        const msg = `${liveProduct.name} is out of stock. Please remove it from your order.`;
        showToast(msg);
        return { error: msg };
      }
      if (maxStock !== null && requestedQty > maxStock) {
        const msg = `Only ${maxStock} left in stock for ${liveProduct.name}. Please reduce the quantity in Checkout.`;
        showToast(msg);
        return { error: msg };
      }
    }

    const orderNumber = `AAZ-${Math.floor(10000 + Math.random() * 90000)}`;
    const baseOrder = {
      orderId: orderNumber,
      customer: orderData.address?.name || user?.name || '',
      email: user.email || orderData.email || '',
      phone: orderData.address?.phone || user?.phone || '',
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'Placed',
      paymentStatus: 'pending',
      trackingNumber: 'Pending Dispatch',
      items: [...cart],
      subtotal,
      discount: discountAmount,
      shipping: shippingFee,
      total: orderTotal,
      couponCode: appliedCoupon || null,
      persisted: false,
      ...orderData
    };

    if (isSupabaseConfigured && supabase) {
      const rpcOrder = {
        order_number: orderNumber,
        customer_name: baseOrder.customer,
        customer_email: baseOrder.email,
        customer_phone: baseOrder.phone,
        shipping_address: baseOrder.address || {},
        subtotal: baseOrder.subtotal,
        discount: baseOrder.discount,
        shipping_fee: baseOrder.shipping,
        total: baseOrder.total,
        coupon_code: baseOrder.couponCode,
        payment_method: baseOrder.paymentMethod || 'UPI'
      };
      const rpcItems = baseOrder.items.map((item) => ({
        product_id: item.product?.dbId || (isUuid(item.product?.id) ? item.product.id : null),
        product_name: item.product?.name || 'Aazhi Piece',
        sku: item.product?.sku || null,
        variant: item.variant || {},
        quantity: item.quantity,
        unit_price: Number(item.product?.price) || 0
      }));

      const { data, error } = await supabase.rpc('create_store_order', {
        p_order: rpcOrder,
        p_items: rpcItems
      });

      if (!error && data) {
        baseOrder.dbId = data.id;
        baseOrder.orderId = data.order_number || orderNumber;
        baseOrder.persisted = true;
      } else if (error?.message && /left in stock/i.test(error.message)) {
        showToast(error.message);
        // Refresh live products so UI reflects accurate remaining stock
        supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false })
          .then(({ data: pData, error: pErr }) => {
            if (!pErr && Array.isArray(pData) && pData.length > 0) {
              setProducts(pData.map(mapProductFromDb));
            }
          })
          .catch(() => {});
        return { error: error.message };
      } else {
        console.warn('Order DB save failed:', error?.message);
        showToast('Order recorded locally. Run updated supabase/schema.sql in Supabase to persist orders.');
      }
    }

    // 2. Decrement local stock counts for items that have an explicit stockQuantity
    setProducts((prev) =>
      prev.map((p) => {
        const ordered = qtyByProductId[p.id];
        if (!ordered || typeof p.stockQuantity !== 'number') return p;
        const nextQty = Math.max(0, p.stockQuantity - ordered);
        return { ...p, stockQuantity: nextQty, inStock: nextQty > 0 };
      })
    );

    setOrders((prev) => [baseOrder, ...prev]);
    clearCart();
    setAppliedCoupon(null);
    if (baseOrder.persisted) {
      showToast(`Order #${baseOrder.orderId} saved! Payment confirmation pending.`);
    }
    return baseOrder;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: newStatus } : o))
    );
    if (isAdmin && isSupabaseConfigured && supabase) {
      const target = orders.find((o) => o.orderId === orderId);
      let q = supabase.from('orders').update({ order_status: newStatus, updated_at: new Date().toISOString() });
      q = target?.dbId ? q.eq('id', target.dbId) : q.eq('order_number', orderId);
      const { error } = await q;
      if (error) {
        showToast(`Status updated locally (Supabase error: ${error.message})`);
        return;
      }
    }
    showToast(`Order #${orderId} status updated to: ${newStatus}`);
  };

  const updateOrderTracking = async (orderId, trackingNumber) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, trackingNumber } : o))
    );
    if (isAdmin && isSupabaseConfigured && supabase) {
      const target = orders.find((o) => o.orderId === orderId);
      let q = supabase.from('orders').update({ tracking_number: trackingNumber, updated_at: new Date().toISOString() });
      q = target?.dbId ? q.eq('id', target.dbId) : q.eq('order_number', orderId);
      const { error } = await q;
      if (error) {
        showToast(`Tracking updated locally (Supabase error: ${error.message})`);
        return;
      }
    }
    showToast(`Tracking number updated for Order #${orderId}.`);
  };

  const adminAddCoupon = async (coupon) => {
    const cleanCode = coupon.code.trim().toUpperCase();
    if (coupons.some((c) => c.code === cleanCode)) {
      showToast(`Coupon "${cleanCode}" already exists.`);
      return;
    }
    const localCoupon = { ...coupon, id: `cpn-${Date.now()}`, code: cleanCode, active: true };

    if (isAdmin && isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('coupons')
        .insert({
          code: cleanCode,
          type: coupon.type || 'percent',
          value: Number(coupon.value) || 0,
          min_order: Number(coupon.minOrder) || 0,
          expiry: coupon.expiry || null,
          active: true
        })
        .select()
        .single();
      if (!error && data) {
        setCoupons((prev) => [mapCouponFromDb(data), ...prev]);
        showToast(`Coupon "${cleanCode}" saved to Supabase.`);
        return;
      }
      console.warn('Coupon DB insert failed:', error?.message);
      showToast(`Coupon saved locally (run schema.sql for DB sync: ${error?.message || 'error'})`);
    } else {
      showToast(`Coupon "${cleanCode}" created.`);
    }
    setCoupons((prev) => [localCoupon, ...prev]);
  };

  const adminToggleCoupon = async (id) => {
    const target = coupons.find((c) => c.id === id);
    const nextActive = target ? !target.active : true;
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: nextActive } : c)));

    if (isAdmin && isSupabaseConfigured && supabase && isUuid(target?.dbId || id)) {
      const { error } = await supabase
        .from('coupons')
        .update({ active: nextActive })
        .eq('id', target?.dbId || id);
      if (error) {
        showToast(`Coupon toggled locally (Supabase error: ${error.message})`);
        return;
      }
    }
    showToast('Coupon status updated.');
  };

  const adminDeleteCoupon = async (id) => {
    const target = coupons.find((c) => c.id === id);
    setCoupons((prev) => prev.filter((c) => c.id !== id));

    if (isAdmin && isSupabaseConfigured && supabase && isUuid(target?.dbId || id)) {
      const { error } = await supabase.from('coupons').delete().eq('id', target?.dbId || id);
      if (error) {
        showToast(`Coupon removed locally (Supabase error: ${error.message})`);
        return;
      }
    }
    showToast('Coupon deleted.');
  };

  // Admin Actions (Products & Announcements synced to Supabase when configured)
  const adminAddProduct = async (newProduct) => {
    const slug = newProduct.id || `aazhi-${newProduct.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`;
    const productToAdd = {
      ...newProduct,
      id: slug,
      slug,
      inStock: typeof newProduct.stockQuantity === 'number' ? newProduct.stockQuantity > 0 : true
    };

    if (isAdmin && isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('products')
        .insert(mapProductToDb(productToAdd))
        .select()
        .single();
      if (!error && data) {
        setProducts((prev) => [mapProductFromDb(data), ...prev]);
        showToast(`Product "${newProduct.name}" saved to Supabase.`);
        return;
      }
      console.warn('Product DB insert failed:', error?.message);
      showToast(`Product added locally (Supabase error: ${error?.message || 'check schema.sql'})`);
    } else {
      showToast(`Product "${newProduct.name}" added to inventory.`);
    }
    setProducts((prev) => [productToAdd, ...prev]);
  };

  const adminUpdateProduct = async (productId, updatedFields) => {
    const existing = products.find((p) => p.id === productId);
    const merged = existing ? { ...existing, ...updatedFields } : { id: productId, ...updatedFields };
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? merged : p))
    );

    if (isAdmin && isSupabaseConfigured && supabase) {
      const dbPayload = mapProductToDb(merged);
      const { data, error } = existing?.dbId
        ? await supabase.from('products').update(dbPayload).eq('id', existing.dbId).select().single()
        : await supabase.from('products').upsert(dbPayload, { onConflict: 'slug' }).select().single();
      if (!error && data) {
        const mapped = mapProductFromDb(data);
        setProducts((prev) => prev.map((p) => (p.id === productId ? mapped : p)));
        showToast('Product updated in Supabase.');
        return;
      }
      if (error) {
        showToast(`Updated locally (Supabase error: ${error.message})`);
        return;
      }
    }
    showToast('Product specifications updated successfully.');
  };

  const adminDeleteProduct = async (productId) => {
    const existing = products.find((p) => p.id === productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));

    if (isAdmin && isSupabaseConfigured && supabase) {
      let q = supabase.from('products').delete();
      q = existing?.dbId ? q.eq('id', existing.dbId) : q.eq('slug', productId);
      const { error } = await q;
      if (error) {
        showToast(`Removed locally (Supabase error: ${error.message})`);
        return;
      }
    }
    showToast('Product removed from catalog.');
  };

  const adminUpdateAnnouncements = async (newList) => {
    setAnnouncements(newList);
    if (isAdmin && isSupabaseConfigured && supabase) {
      const { error: delErr } = await supabase.from('announcements').delete().neq('sort_order', -999999);
      const rows = newList.map((text, idx) => ({ text, sort_order: idx, active: true }));
      const { error: insErr } = await supabase.from('announcements').insert(rows);
      if (delErr || insErr) {
        showToast(`Announcements updated locally (Supabase error: ${(delErr || insErr).message})`);
        return;
      }
    }
    showToast('Announcement ticker updated.');
  };

  // User Authentication Actions (Supabase Auth)
  const signInWithEmail = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Authentication service is not configured yet.' };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (error) return { error: error.message };
    const mapped = mapSupabaseUser(data.user);
    const signedInAsAdmin =
      mapped.role === 'admin' ||
      (mapped.email || '').trim().toLowerCase() === configuredAdminEmail;
    setUser(mapped);
    setIsAuthModalOpen(false);
    if (signedInAsAdmin) {
      try { sessionStorage.removeItem('aazhi_return_after_auth'); } catch {}
      setIsAdminMode(true);
      navigate('admin', null, null, { replace: true });
      showToast('Signed in to Aazhi Admin Console.');
    } else {
      let returnTarget = null;
      try {
        returnTarget = sessionStorage.getItem('aazhi_return_after_auth');
        sessionStorage.removeItem('aazhi_return_after_auth');
      } catch {}
      if (returnTarget === 'checkout') {
        navigate('checkout', null, null, { replace: true });
      } else if (activeView === 'auth') {
        navigate('account', null, null, { replace: true });
      }
      showToast(`Welcome back, ${mapped.name}!`);
    }
    return { user: mapped };
  };

  const signUpWithEmail = async ({ name, email, password, phone = '' }) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Authentication service is not configured yet.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { full_name: name.trim(), phone: phone.trim() }
      }
    });
    if (error) return { error: error.message };

    if (data.session?.user) {
      const mapped = mapSupabaseUser(data.session.user);
      setUser(mapped);
      setIsAuthModalOpen(false);
      let returnTarget = null;
      try {
        returnTarget = sessionStorage.getItem('aazhi_return_after_auth');
        sessionStorage.removeItem('aazhi_return_after_auth');
      } catch {}
      if (returnTarget === 'checkout') {
        navigate('checkout', null, null, { replace: true });
      } else if (activeView === 'auth') {
        navigate('account', null, null, { replace: true });
      }
      showToast(`Welcome to Aazhi, ${mapped.name}!`);
      return { user: mapped, needsConfirmation: false };
    }
    return { needsConfirmation: true };
  };

  const resetPassword = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Authentication service is not configured yet.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}`
    });
    if (error) return { error: error.message };
    return { success: true };
  };

  const loginUser = (userData) => {
    setUser(userData);
    setIsAuthModalOpen(false);
    showToast(`Welcome back, ${userData.name}!`);
  };

  const updateUserProfile = async ({ name, phone, handle }) => {
    if (!user) return { error: 'Please sign in first.' };
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Authentication service is not configured.' };
    }
    const cleanHandle = (handle || '').trim().replace(/[^a-zA-Z0-9._-]/g, '');
    const { data, error } = await supabase.auth.updateUser({
      data: {
        full_name: (name || '').trim(),
        phone: (phone || '').trim(),
        handle: cleanHandle
      }
    });
    if (error) return { error: error.message };
    const mapped = mapSupabaseUser(data.user);
    setUser(mapped);
    showToast('Profile details updated.');
    return { user: mapped };
  };

  const updateUserEmail = async (newEmail) => {
    if (!user) return { error: 'Please sign in first.' };
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Authentication service is not configured.' };
    }
    const cleanEmail = (newEmail || '').trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { error: 'Please enter a valid email address.' };
    }
    const { error } = await supabase.auth.updateUser({ email: cleanEmail });
    if (error) return { error: error.message };
    showToast('Confirmation link sent to verify your new email.');
    return { success: true };
  };

  const updateUserPassword = async (newPassword) => {
    if (!user) return { error: 'Please sign in first.' };
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Authentication service is not configured.' };
    }
    if (!newPassword || newPassword.length < 6) {
      return { error: 'Password must be at least 6 characters.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return { error: error.message };
    showToast('Password updated successfully.');
    return { success: true };
  };

  const saveUserAddresses = async (addresses) => {
    if (!user) return { error: 'Please sign in first.' };
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Authentication service is not configured.' };
    }
    const { data, error } = await supabase.auth.updateUser({
      data: { addresses }
    });
    if (error) return { error: error.message };
    const mapped = mapSupabaseUser(data.user);
    setUser(mapped);
    showToast('Saved addresses updated.');
    return { user: mapped };
  };

  const savePaymentPreferences = async (paymentPreferences) => {
    if (!user) return { error: 'Please sign in first.' };
    if (!isSupabaseConfigured || !supabase) {
      return { error: 'Authentication service is not configured.' };
    }
    const { data, error } = await supabase.auth.updateUser({
      data: { paymentPreferences }
    });
    if (error) return { error: error.message };
    const mapped = mapSupabaseUser(data.user);
    setUser(mapped);
    showToast('Payment preferences saved.');
    return { user: mapped };
  };

  const logoutUser = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
    setIsAdminMode(false);
    navigate('home', null, null, { replace: true });
    showToast('Signed out of your account.');
  };

  return (
    <StoreContext.Provider
      value={{
        // Routing
        activeView,
        selectedProductId,
        quickViewProduct,
        setQuickViewProduct,
        navigate,
        goBack,

        // Products & Categories
        products,
        categories: CATEGORIES_DATA,
        announcements,
        catalogFilters,
        setCatalogFilters,

        // Cart
        cart,
        cartCount,
        getProductStock,
        getProductQtyInCart,
        subtotal,
        freeShippingThreshold,
        amountToFreeShipping,
        shippingFee,
        discountAmount,
        appliedCoupon,
        orderTotal,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        isCartOpen,
        setIsCartOpen,

        // Wishlist
        wishlist,
        toggleWishlist,
        isInWishlist,

        // User & Orders
        user,
        authLoading,
        orders,
        ordersLoading,
        placeOrder,
        updateOrderStatus,
        signInWithEmail,
        signUpWithEmail,
        resetPassword,
        updateUserProfile,
        updateUserEmail,
        updateUserPassword,
        saveUserAddresses,
        savePaymentPreferences,
        loginUser,
        logoutUser,

        // Modals
        isSearchOpen,
        setIsSearchOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        isAdminMode,
        setIsAdminMode,

        // Admin
        isAdmin,
        configuredAdminEmail,
        coupons,
        updateOrderTracking,
        adminAddProduct,
        adminUpdateProduct,
        adminDeleteProduct,
        adminUpdateAnnouncements,
        adminAddCoupon,
        adminToggleCoupon,
        adminDeleteCoupon,
        uploadProductImage,

        // Toast
        toast,
        showToast
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
}
