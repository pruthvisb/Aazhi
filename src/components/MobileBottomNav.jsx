import React from 'react';
import { Home, Grid, Search, ShoppingBag, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * Sticky bottom tab bar for phone viewports (<= 768px).
 * Provides thumb-friendly navigation with iPhone safe-area padding.
 */
export default function MobileBottomNav() {
  const {
    activeView,
    navigate,
    cartCount,
    user,
    isAdmin,
    setIsSearchOpen,
    setIsCartOpen,
    setIsAuthModalOpen
  } = useStore();

  const handleAccount = () => {
    if (!user) navigate('auth');
    else if (isAdmin) navigate('admin');
    else navigate('account');
  };

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile quick navigation">
      <button
        type="button"
        className={`mbn-item ${activeView === 'home' ? 'active' : ''}`}
        onClick={() => navigate('home')}
      >
        <Home size={20} />
        <span>Home</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${activeView === 'catalog' ? 'active' : ''}`}
        onClick={() => navigate('catalog')}
      >
        <Grid size={20} />
        <span>Shop</span>
      </button>

      <button
        type="button"
        className="mbn-item"
        onClick={() => setIsSearchOpen(true)}
      >
        <Search size={20} />
        <span>Search</span>
      </button>

      <button
        type="button"
        className="mbn-item"
        onClick={() => setIsCartOpen(true)}
      >
        <span className="mbn-icon-wrap">
          <ShoppingBag size={20} />
          {cartCount > 0 && <em className="mbn-badge">{cartCount}</em>}
        </span>
        <span>Bag</span>
      </button>

      <button
        type="button"
        className={`mbn-item ${activeView === 'account' || activeView === 'admin' || activeView === 'auth' ? 'active' : ''}`}
        onClick={handleAccount}
      >
        <User size={20} />
        <span>{user ? (isAdmin ? 'Admin' : 'Account') : 'Sign In'}</span>
      </button>
    </nav>
  );
}
