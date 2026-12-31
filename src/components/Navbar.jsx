import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Heart, 
  ShoppingBag, 
  User, 
  Menu, 
  X, 
  ChevronDown, 
  Sparkles, 
  Play, 
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  Phone
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Navbar({ onReplayIntro }) {
  const {
    activeView,
    navigate,
    cartCount,
    wishlist,
    user,
    isAdmin,
    setIsCartOpen,
    setIsSearchOpen,
    setIsAuthModalOpen,
    announcements,
    catalogFilters,
    setCatalogFilters
  } = useStore();

  const [announcementIdx, setAnnouncementIdx] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeMegaMenu, setActiveMegaMenu] = useState(null); // 'necklaces' | 'earrings' | 'rings' | 'collections'
  const [isScrolled, setIsScrolled] = useState(false);

  // Auto-rotate announcement bar
  useEffect(() => {
    if (!announcements || announcements.length === 0) return;
    const timer = setInterval(() => {
      setAnnouncementIdx((prev) => (prev + 1) % announcements.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [announcements]);

  // Scroll detection for sticky header refinement
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleCategoryClick = (catName) => {
    navigate('catalog', null, { category: catName, collection: 'All' });
    setActiveMegaMenu(null);
    setIsMobileMenuOpen(false);
  };

  const handleCollectionClick = (collName) => {
    navigate('catalog', null, { collection: collName, category: 'All' });
    setActiveMegaMenu(null);
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      {/* A. PROMOTIONAL ANNOUNCEMENT BAR */}
      <div className="announcement-bar-strip">
        <div className="announcement-container" style={{ justifyContent: 'center' }}>
          <div className="announcement-content">
            <span className="announcement-sparkle">&#10022;</span>
            <span
              className="announcement-text"
              dangerouslySetInnerHTML={{
                __html: announcements[announcementIdx] || 'Shipping Across India • Dispatched in 1–3 Days'
              }}
            />
          </div>
        </div>
      </div>

      {/* B. MAIN RESPONSIVE NAVIGATION BAR */}
      <header className={`main-navbar ${isScrolled ? 'scrolled-header' : ''}`}>
        <div className="navbar-container">
          {/* Mobile Menu Trigger */}
          <button
            className="mobile-toggle-btn"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open mobile navigation menu"
          >
            <Menu size={22} />
          </button>

          {/* Brand Identity (Left-aligned) */}
          <div className="brand-center-lockup brand-left-lockup" onClick={() => navigate('home')}>
            <img
              src="/assets/logo_emerald.jpg"
              alt="AAZHI Emblem"
              className="brand-logo-img navbar-emerald-badge"
            />
            <div className="brand-text-stack">
              <span className="brand-main-name">AAZHI</span>
              <span className="brand-tagline-motto">YOUR OCEAN, YOUR ELEGANCE</span>
            </div>
          </div>

          {/* Desktop Center Nav Links with Mega Menus */}
          <nav className="desktop-nav-links" aria-label="Main Navigation">
            <button
              className={`nav-link-btn ${activeView === 'home' ? 'active-link' : ''}`}
              onClick={() => navigate('home')}
            >
              Home
            </button>

            <button
              className="nav-link-btn"
              onClick={() => handleCollectionClick('New Arrivals')}
            >
              New Arrivals <span className="gold-pill-mini">NEW</span>
            </button>

            {/* Necklaces Mega Menu */}
            <div
              className="mega-menu-anchor"
              onMouseEnter={() => setActiveMegaMenu('necklaces')}
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              <button
                className="nav-link-btn with-chevron"
                onClick={() => handleCategoryClick('Necklaces')}
              >
                Necklaces <ChevronDown size={14} className="chevron-icon" />
              </button>

              {activeMegaMenu === 'necklaces' && (
                <div className="mega-menu-dropdown">
                  <div className="mega-menu-grid">
                    <div className="mega-col">
                      <h4>By Style &amp; Finish</h4>
                      <button onClick={() => handleCategoryClick('Necklaces')}>Gold-Tone Finish</button>
                      <button onClick={() => handleCategoryClick('Necklaces')}>Rose Gold-Tone</button>
                      <button onClick={() => handleCategoryClick('Necklaces')}>Decorative Stone Accents</button>
                      <button onClick={() => handleCategoryClick('Necklaces')}>Anti-Tarnish Daily Wear</button>
                    </div>
                    <div className="mega-col">
                      <h4>Categories</h4>
                      <button onClick={() => handleCategoryClick('Necklaces')}>All Necklaces</button>
                      <button onClick={() => handleCategoryClick('Pendants')}>Floral Pendants</button>
                      <button onClick={() => handleCategoryClick('Necklaces')}>Layered Chains</button>
                      <button onClick={() => handleCategoryClick('Necklaces')}>Charm Necklaces</button>
                    </div>
                    <div className="mega-card-preview">
                      <div className="preview-img-box">
                        <img src="/assets/products/tulip-bloom-necklace-1.jpg" alt="Tulip Bloom Beaded Necklace" />
                      </div>
                      <div className="preview-details">
                        <span className="preview-tag">FEATURED</span>
                        <h5>Tulip Bloom Beaded Necklace</h5>
                        <p>Gold-Tone Finish &bull; Decorative Stones</p>
                        <span className="preview-link" onClick={() => navigate('product-detail', 'tulip-bloom-beaded-necklace')}>
                          Explore Design &rarr;
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Earrings Mega Menu */}
            <div
              className="mega-menu-anchor"
              onMouseEnter={() => setActiveMegaMenu('earrings')}
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              <button
                className="nav-link-btn with-chevron"
                onClick={() => handleCategoryClick('Earrings')}
              >
                Earrings <ChevronDown size={14} className="chevron-icon" />
              </button>

              {activeMegaMenu === 'earrings' && (
                <div className="mega-menu-dropdown">
                  <div className="mega-menu-grid">
                    <div className="mega-col">
                      <h4>Earring Types</h4>
                      <button onClick={() => handleCategoryClick('Earrings')}>All Earrings</button>
                      <button onClick={() => handleCategoryClick('Earrings')}>Teardrop &amp; Dangles</button>
                      <button onClick={() => handleCategoryClick('Earrings')}>Micro-Studs (Flat-back)</button>
                      <button onClick={() => handleCategoryClick('Earrings')}>Ocean Wave Hoops</button>
                    </div>
                    <div className="mega-col">
                      <h4>Occasion</h4>
                      <button onClick={() => handleCategoryClick('Earrings')}>Everyday Lightweight</button>
                      <button onClick={() => handleCategoryClick('Earrings')}>Workwear &amp; Minimal</button>
                      <button onClick={() => handleCategoryClick('Earrings')}>Festive &amp; Party</button>
                      <button onClick={() => handleCategoryClick('Earrings')}>Bridal Chandeliers</button>
                    </div>
                    <div className="mega-card-preview">
                      <div className="preview-img-box">
                        <img src="/assets/logo_transparent.png" alt="Ocean Whispers Teardrop" />
                      </div>
                      <div className="preview-details">
                        <span className="preview-tag">BESTSELLER</span>
                        <h5>Ocean Whispers Drops</h5>
                        <p>Water-resistant &bull; Hypoallergenic</p>
                        <span className="preview-link" onClick={() => navigate('product-detail', 'ocean-whispers-earrings')}>
                          View Details &rarr;
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              className="nav-link-btn"
              onClick={() => handleCategoryClick('Rings')}
            >
              Rings
            </button>

            <button
              className="nav-link-btn"
              onClick={() => handleCategoryClick('Bracelets')}
            >
              Bracelets
            </button>

            {/* Collections Mega Menu */}
            <div
              className="mega-menu-anchor"
              onMouseEnter={() => setActiveMegaMenu('collections')}
              onMouseLeave={() => setActiveMegaMenu(null)}
            >
              <button
                className="nav-link-btn with-chevron"
                onClick={() => handleCollectionClick('All')}
              >
                Collections <ChevronDown size={14} className="chevron-icon" />
              </button>

              {activeMegaMenu === 'collections' && (
                <div className="mega-menu-dropdown">
                  <div className="mega-menu-grid">
                    <div className="mega-col">
                      <h4>Featured Ateliers</h4>
                      <button onClick={() => handleCollectionClick('Royal Lotus Collection')}>Royal Lotus Collection</button>
                      <button onClick={() => handleCollectionClick('Best Sellers')}>Best Sellers</button>
                      <button onClick={() => handleCollectionClick('Trending Now')}>Trending Now</button>
                      <button onClick={() => handleCollectionClick('Everyday Elegance')}>Everyday Elegance</button>
                      <button onClick={() => handleCollectionClick('Festive Collection')}>Festive Collection</button>
                    </div>
                    <div className="mega-col">
                      <h4>Special Collections</h4>
                      <button onClick={() => handleCategoryClick('Jewellery Sets')}>Bridal Parure Sets</button>
                      <button onClick={() => handleCategoryClick('Accessories')}>Bespoke Velvet Cases</button>
                      <button onClick={() => handleCollectionClick('Festive Collection')}>Festive Heirlooms</button>
                    </div>
                    <div className="mega-card-preview">
                      <div className="preview-img-box">
                        <img src="/assets/logo_vignette.png" alt="Aazhi Atelier Story" />
                      </div>
                      <div className="preview-details">
                        <span className="preview-tag">AAZHI</span>
                        <h5>"Your ocean, your elegance"</h5>
                        <p>Anti-Tarnish &amp; Artificial Flower Accessories</p>
                        <span className="preview-link" onClick={() => navigate('catalog')}>
                          Discover All &rarr;
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* About Us */}
            <button
              className={`nav-link-btn ${activeView === 'about' ? 'active-link' : ''}`}
              onClick={() => navigate('about')}
            >
              About Us
            </button>
          </nav>

          {/* Right Utilities (Search, Account, Wishlist, Cart) */}
          <div className="navbar-utilities-right">
            <button
              className="utility-icon-btn"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search Jewellery Collection"
              title="Search"
            >
              <Search size={19} />
            </button>

            <button
              className="utility-icon-btn"
              onClick={() => {
                if (!user) setIsAuthModalOpen(true);
                else if (isAdmin) navigate('admin');
                else navigate('account');
              }}
              aria-label="Customer Account Profile"
              title={user ? (isAdmin ? 'Admin Console' : `Signed in as ${user.name}`) : 'Sign In'}
            >
              <User size={19} />
              {user && <span className="user-active-dot" />}
            </button>

            <button
              className="utility-icon-btn"
              onClick={() => navigate('account')}
              aria-label="View Saved Wishlist"
              title="Private Wishlist"
            >
              <Heart size={19} />
              {wishlist.length > 0 && (
                <span className="utility-badge-counter">{wishlist.length}</span>
              )}
            </button>

            <button
              className="utility-icon-btn cart-bag-btn"
              onClick={() => setIsCartOpen(true)}
              aria-label="View Shopping Bag"
              title="Shopping Bag"
            >
              <ShoppingBag size={19} />
              <span className="utility-badge-counter cart-count-pill">{cartCount}</span>
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE SLIDE-OUT NAVIGATION DRAWER */}
      {isMobileMenuOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setIsMobileMenuOpen(false)}>
          <aside className="mobile-drawer-panel" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <div className="mobile-logo-lockup" onClick={() => { navigate('home'); setIsMobileMenuOpen(false); }}>
                <img src="/assets/logo_transparent.png" alt="AAZHI Logo" />
                <span>AAZHI</span>
              </div>
              <button
                className="close-drawer-btn"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mobile-search-bar" onClick={() => { setIsMobileMenuOpen(false); setIsSearchOpen(true); }}>
              <Search size={16} />
              <span>Search rings, necklaces, earrings...</span>
            </div>

            <nav className="mobile-nav-list">
              <button onClick={() => { navigate('home'); setIsMobileMenuOpen(false); }}>
                <span>Home</span> <ChevronRight size={16} />
              </button>
              <button onClick={() => handleCollectionClick('New Arrivals')}>
                <span>New Arrivals</span> <span className="badge-new-pill">NEW</span>
              </button>
              <button onClick={() => handleCategoryClick('Necklaces')}>
                <span>Necklaces &amp; Pendants</span> <ChevronRight size={16} />
              </button>
              <button onClick={() => handleCategoryClick('Earrings')}>
                <span>Earrings &amp; Studs</span> <ChevronRight size={16} />
              </button>
              <button onClick={() => handleCategoryClick('Rings')}>
                <span>Rings &amp; Bands</span> <ChevronRight size={16} />
              </button>
              <button onClick={() => handleCategoryClick('Bracelets')}>
                <span>Bracelets &amp; Bangles</span> <ChevronRight size={16} />
              </button>
              <button onClick={() => handleCollectionClick('Royal Lotus Collection')}>
                <span>The Royal Lotus Collection</span> <ChevronRight size={16} />
              </button>
              <button onClick={() => { navigate('account'); setIsMobileMenuOpen(false); }}>
                <span>My Account &amp; Orders</span> <ChevronRight size={16} />
              </button>
              <button onClick={() => {
                setIsMobileMenuOpen(false);
                navigate('about');
              }}>
                <span>About Us</span> <ChevronRight size={16} />
              </button>
            </nav>

            <div className="mobile-drawer-footer">
              <div className="mobile-trust-note">
                <ShieldCheck size={16} /> Anti-Tarnish &amp; Artificial Flower Accessories
              </div>
              <p className="mobile-phone-link">
                <Phone size={14} /> Client Care: +91 98401 23456
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
