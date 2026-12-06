import React, { createContext, useContext, useState, useEffect } from 'react';
import { INITIAL_PRODUCTS, CATEGORIES_DATA, ANNOUNCEMENTS_LIST } from '../data/products';

const StoreContext = createContext();

export function StoreProvider({ children }) {
  // Navigation Routing State
  const [activeView, setActiveView] = useState('home');
  const [selectedProductId, setSelectedProductId] = useState('aazhi-lotus-pendant');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Products & Categories (Stateful for Admin mutations)
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_inventory');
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
      const saved = localStorage.getItem('aazhi_cart');
      return saved ? JSON.parse(saved) : [
        {
          cartItemId: 'item-1',
          product: INITIAL_PRODUCTS[0], // Blossom Pearl Necklace ₹4,299
          quantity: 1,
          variant: { metal: '18K Gold Plated', size: 'Standard (16-18 Inch)' }
        },
        {
          cartItemId: 'item-2',
          product: INITIAL_PRODUCTS[1], // Lotus Drop Earrings ₹2,199
          quantity: 1,
          variant: { metal: '18K Rose Gold Plated' }
        }
      ];
    } catch {
      return [];
    }
  });

  // Wishlist State
  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_wishlist');
      return saved ? JSON.parse(saved) : ['aazhi-lotus-pendant', 'ocean-whispers-earrings'];
    } catch {
      return [];
    }
  });

  // User Authentication & Profile
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_user');
      return saved ? JSON.parse(saved) : {
        id: 'usr-8821',
        name: 'Priya Sundaram',
        email: 'priya.sundaram@example.com',
        phone: '+91 98401 23456',
        addresses: [
          {
            id: 'addr-1',
            isDefault: true,
            label: 'Home',
            name: 'Priya Sundaram',
            addressLine: 'A-402, Ocean Vista Residences, Race Course',
            city: 'Coimbatore',
            state: 'Tamil Nadu',
            pincode: '641004',
            phone: '+91 98401 23456'
          },
          {
            id: 'addr-2',
            isDefault: false,
            label: 'Office',
            name: 'Priya Sundaram',
            addressLine: 'Level 4, TIDEL Park, Avinashi Road',
            city: 'Coimbatore',
            state: 'Tamil Nadu',
            pincode: '641001',
            phone: '+91 98401 23456'
          }
        ]
      };
    } catch {
      return null;
    }
  });

  // Orders History
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('aazhi_orders');
      return saved ? JSON.parse(saved) : [
        {
          orderId: 'AZH10248',
          customer: 'Priya S.',
          date: '14 Mar 2026',
          status: 'Out for Delivery',
          trackingNumber: 'BLUEDART-8492091',
          items: [
            {
              product: INITIAL_PRODUCTS[0],
              quantity: 1,
              price: 4299,
              variant: { metal: '18K Gold Plated' }
            },
            {
              product: INITIAL_PRODUCTS[1],
              quantity: 1,
              price: 2199,
              variant: { metal: '18K Rose Gold Plated' }
            }
          ],
          subtotal: 6498,
          discount: 0,
          shipping: 0,
          total: 6498,
          paymentMethod: 'UPI (Google Pay)',
          address: {
            name: 'Priya Sundaram',
            addressLine: 'A-402, Ocean Vista Residences, Race Course',
            city: 'Coimbatore',
            state: 'Tamil Nadu',
            pincode: '641004'
          }
        },
        {
          orderId: 'AZH10247',
          customer: 'Meera K.',
          date: '12 Mar 2026',
          status: 'Delivered',
          trackingNumber: 'BLUEDART-8492090',
          items: [
            {
              product: INITIAL_PRODUCTS[1],
              quantity: 1,
              price: 2199,
              variant: { metal: '18K Rose Gold Plated' }
            }
          ],
          subtotal: 2199,
          discount: 0,
          shipping: 0,
          total: 2199,
          paymentMethod: 'Credit Card',
          address: {
            name: 'Meera K.',
            addressLine: '12, Anna Nagar',
            city: 'Chennai',
            state: 'Tamil Nadu',
            pincode: '600028'
          }
        },
        {
          orderId: 'AZH10246',
          customer: 'Divya R.',
          date: '10 Mar 2026',
          status: 'Processing',
          trackingNumber: 'BLUEDART-8492089',
          items: [
            {
              product: INITIAL_PRODUCTS[0],
              quantity: 1,
              price: 4299,
              variant: { metal: '18K Gold Plated' }
            }
          ],
          subtotal: 4299,
          discount: 0,
          shipping: 0,
          total: 4299,
          paymentMethod: 'Net Banking',
          address: {
            name: 'Divya R.',
            addressLine: '84, Indiranagar',
            city: 'Bangalore',
            state: 'Karnataka',
            pincode: '560001'
          }
        }
      ];
    } catch {
      return [];
    }
  });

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
  const [appliedCoupon, setAppliedCoupon] = useState('AAZHI10'); // Default welcome offer
  const [toast, setToast] = useState(null);

  // Sync state to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem('aazhi_inventory', JSON.stringify(products));
      localStorage.setItem('aazhi_cart', JSON.stringify(cart));
      localStorage.setItem('aazhi_wishlist', JSON.stringify(wishlist));
      localStorage.setItem('aazhi_orders', JSON.stringify(orders));
      localStorage.setItem('aazhi_announcements', JSON.stringify(announcements));
      if (user) localStorage.setItem('aazhi_user', JSON.stringify(user));
    } catch (e) {
      console.warn('Storage sync issue', e);
    }
  }, [products, cart, wishlist, orders, user, announcements]);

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

  // Cart Calculations
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const freeShippingThreshold = 999;
  const amountToFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const shippingFee = subtotal >= freeShippingThreshold || cartCount === 0 ? 0 : 150;

  // Coupon Discount
  let discountAmount = 0;
  if (appliedCoupon === 'AAZHI10') {
    discountAmount = Math.round(subtotal * 0.10);
  } else if (appliedCoupon === 'WELCOME500' && subtotal >= 2500) {
    discountAmount = 500;
  } else if (appliedCoupon === 'FESTIVE15') {
    discountAmount = Math.round(subtotal * 0.15);
  }
  const orderTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  // Cart Actions
  const addToCart = (product, quantity = 1, variant = { metal: '18K Rose Gold' }) => {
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
    if (cleanCode === 'AAZHI10' || cleanCode === 'WELCOME500' || cleanCode === 'FESTIVE15') {
      setAppliedCoupon(cleanCode);
      showToast(`Coupon code ${cleanCode} applied successfully!`);
      return { success: true };
    }
    showToast('Invalid coupon code. Try "AAZHI10" or "WELCOME500".');
    return { success: false, error: 'Invalid Coupon' };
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

  // User Actions
  const loginUser = (userData) => {
    setUser(userData);
    setIsAuthModalOpen(false);
    showToast(`Welcome back, ${userData.name}!`);
  };

  const logoutUser = () => {
    setUser(null);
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
        orders,
        placeOrder,
        updateOrderStatus,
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
        adminAddProduct,
        adminUpdateProduct,
        adminDeleteProduct,
        adminUpdateAnnouncements,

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
