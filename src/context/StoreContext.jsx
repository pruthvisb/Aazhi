import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_PRODUCTS, CATEGORIES_DATA, ANNOUNCEMENTS_LIST } from '../data/products';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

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

export function StoreProvider({ children }) {
  // Navigation Routing State
  const [activeView, setActiveView] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState(INITIAL_PRODUCTS[0].id);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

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
  const [catalogFilters, setCatalogFilters] = useState({
    category: 'All',
    collection: 'All',
    metal: 'All',
    occasion: 'All',
    minPrice: 0,
    maxPrice: 15000,
    sort: 'featured',
    searchQuery: '',
    inStockOnly: false
  });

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
  const configuredAdminEmail = (import.meta.env.VITE_ADMIN_EMAIL || 'aazhi.in.contact@gmail.com').trim().toLowerCase();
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
                primaryImage: '/assets/logo.jpg',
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

  // Navigation Helper
  const navigate = (view, productId = null, filterUpdate = null) => {
    if (productId) setSelectedProductId(productId);
    if (filterUpdate) {
      setCatalogFilters((prev) => ({ ...prev, ...filterUpdate }));
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  // Cart Actions
  const addToCart = (product, quantity = 1, variant = { metal: 'Gold-Tone Finish' }) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) => item.product.id === product.id && item.variant?.metal === variant?.metal
      );
      if (existingIdx > -1) {
        const next = [...prev];
        next[existingIdx].quantity += quantity;
        return next;
      }
      return [
        ...prev,
        {
          cartItemId: `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          product,
          quantity,
          variant
        }
      ];
    });
    showToast(`Added ${product.name} to your Shopping Bag.`);
    setIsCartOpen(true);
  };

  const removeFromCart = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
    showToast('Item removed from your Shopping Bag.');
  };

  const updateQuantity = (cartItemId, delta) => {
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

  // Wishlist Actions
  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        showToast('Removed from your Private Wishlist.');
        return prev.filter((id) => id !== productId);
      }
      showToast('Saved to your Private Wishlist.');
      return [...prev, productId];
    });
  };

  const isInWishlist = (productId) => wishlist.includes(productId);

  // Order Placement
  const placeOrder = (orderData) => {
    const newOrder = {
      orderId: `AAZ-${Math.floor(10000 + Math.random() * 90000)}`,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      status: 'Placed',
      trackingNumber: `BLUEDART-${Math.floor(1000000 + Math.random() * 9000000)}`,
      items: [...cart],
      subtotal,
      discount: discountAmount,
      shipping: shippingFee,
      total: orderTotal,
      ...orderData
    };

    setOrders((prev) => [newOrder, ...prev]);
    clearCart();
    showToast(`Order #${newOrder.orderId} confirmed successfully!`);
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, status: newStatus } : o))
    );
    showToast(`Order #${orderId} status updated to: ${newStatus}`);
  };

  const updateOrderTracking = (orderId, trackingNumber) => {
    setOrders((prev) =>
      prev.map((o) => (o.orderId === orderId ? { ...o, trackingNumber } : o))
    );
    showToast(`Tracking number updated for Order #${orderId}.`);
  };

  const adminAddCoupon = (coupon) => {
    const cleanCode = coupon.code.trim().toUpperCase();
    if (coupons.some((c) => c.code === cleanCode)) {
      showToast(`Coupon "${cleanCode}" already exists.`);
      return;
    }
    setCoupons((prev) => [
      { ...coupon, id: `cpn-${Date.now()}`, code: cleanCode, active: true },
      ...prev
    ]);
    showToast(`Coupon "${cleanCode}" created.`);
  };

  const adminToggleCoupon = (id) => {
    setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
    showToast('Coupon status updated.');
  };

  const adminDeleteCoupon = (id) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    showToast('Coupon deleted.');
  };

  // Admin Actions
  const adminAddProduct = (newProduct) => {
    const id = newProduct.id || `aazhi-${newProduct.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}`;
    const productToAdd = {
      ...newProduct,
      id,
      rating: 5.0,
      reviewCount: 1,
      inStock: true
    };
    setProducts((prev) => [productToAdd, ...prev]);
    showToast(`Product "${newProduct.name}" added to inventory.`);
  };

  const adminUpdateProduct = (productId, updatedFields) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...updatedFields } : p))
    );
    showToast('Product specifications updated successfully.');
  };

  const adminDeleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Product removed from catalog.');
  };

  const adminUpdateAnnouncements = (newList) => {
    setAnnouncements(newList);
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
      setIsAdminMode(true);
      setActiveView('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Signed in to Aazhi Admin Console.');
    } else {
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
    setActiveView('home');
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

        // Products & Categories
        products,
        categories: CATEGORIES_DATA,
        announcements,
        catalogFilters,
        setCatalogFilters,

        // Cart
        cart,
        cartCount,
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
