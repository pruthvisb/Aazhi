import React, { useState, useMemo } from 'react';
import { 
  Filter, 
  X, 
  ChevronDown, 
  SlidersHorizontal, 
  Sparkles, 
  RotateCcw,
  Search
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

export default function ProductListingPage() {
  const { products, catalogFilters, setCatalogFilters, navigate } = useStore();
  const [isMobileFilterDrawerOpen, setIsMobileFilterDrawerOpen] = useState(false);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // Category filter
      if (catalogFilters.category !== 'All') {
        if (catalogFilters.category === 'Anti-Tarnish') {
          if (p.category === 'Artificial Flower') return false;
        } else if (p.category !== catalogFilters.category) {
          return false;
        }
      }
      // Collection filter
      if (catalogFilters.collection !== 'All') {
        if (catalogFilters.collection === 'New Arrivals' && p.collection !== 'New Arrivals' && p.badge !== 'New') return false;
        if (catalogFilters.collection === 'Best Sellers' && p.badge !== 'Bestseller' && p.badge !== 'Signature') return false;
        if (catalogFilters.collection === 'Trending Now' && p.badge !== 'Trending' && p.badge !== 'Popular' && p.badge !== 'New') return false;
        if (catalogFilters.collection === 'Everyday Jewellery' && p.collection !== 'Everyday Elegance' && !/everyday|office|evening/i.test(p.occasion || '')) return false;
        if (catalogFilters.collection !== 'New Arrivals' && catalogFilters.collection !== 'Best Sellers' && catalogFilters.collection !== 'Trending Now' && catalogFilters.collection !== 'Everyday Jewellery' && p.collection !== catalogFilters.collection) {
          return false;
        }
      }
      // Metal filter
      if (catalogFilters.metal !== 'All' && !p.metal.includes(catalogFilters.metal)) {
        return false;
      }
      // Occasion filter
      if (catalogFilters.occasion !== 'All' && !p.occasion?.includes(catalogFilters.occasion)) {
        return false;
      }
      // Price range filter
      if (p.price < catalogFilters.minPrice || p.price > catalogFilters.maxPrice) {
        return false;
      }
      // In stock filter
      if (catalogFilters.inStockOnly && !p.inStock) {
        return false;
      }
      // Search query filter
      if (catalogFilters.searchQuery.trim()) {
        const q = catalogFilters.searchQuery.toLowerCase();
        const matchTitle = p.name.toLowerCase().includes(q);
        const matchCategory = p.category.toLowerCase().includes(q);
        const matchDesc = p.description.toLowerCase().includes(q);
        const matchStone = p.stone?.toLowerCase().includes(q);
        if (!matchTitle && !matchCategory && !matchDesc && !matchStone) return false;
      }
      return true;
    }).sort((a, b) => {
      if (catalogFilters.sort === 'price-low') return a.price - b.price;
      if (catalogFilters.sort === 'price-high') return b.price - a.price;
      if (catalogFilters.sort === 'rating') return b.rating - a.rating;
      if (catalogFilters.sort === 'newest') return (b.badge === 'New' ? 1 : 0) - (a.badge === 'New' ? 1 : 0);
      // 'featured' default
      return 0;
    });
  }, [products, catalogFilters]);

  const handleResetFilters = () => {
    setCatalogFilters({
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
  };

  const hasActiveFilters =
    catalogFilters.category !== 'All' ||
    catalogFilters.collection !== 'All' ||
    catalogFilters.metal !== 'All' ||
    catalogFilters.occasion !== 'All' ||
    catalogFilters.minPrice > 0 ||
    catalogFilters.maxPrice < 15000 ||
    catalogFilters.inStockOnly ||
    catalogFilters.searchQuery !== '';

  return (
    <div className="catalog-page-wrapper">
      {/* Breadcrumb Bar */}
      <div className="breadcrumb-strip">
        <div className="container-lux breadcrumb-flex">
          <button onClick={() => navigate('home')}>Home</button>
          <span>/</span>
          <button onClick={() => setCatalogFilters((prev) => ({ ...prev, collection: 'All', category: 'All' }))}>
            Collections
          </button>
          <span>/</span>
          <span className="current-crumb">
            {catalogFilters.category !== 'All' ? catalogFilters.category : catalogFilters.collection !== 'All' ? catalogFilters.collection : 'All Jewellery'}
          </span>
        </div>
      </div>

      {/* Collection Header Banner */}
      <section className="catalog-header-banner">
        <div className="container-lux">
          <span className="catalog-eyebrow">AAZHI COLLECTION</span>
          <h1 className="catalog-main-title">
            {catalogFilters.category !== 'All' ? catalogFilters.category : catalogFilters.collection !== 'All' ? catalogFilters.collection : 'All Collections'}
          </h1>
          <p className="catalog-header-desc">
            Affordable anti-tarnish jewellery and artificial flower accessories accented with simple decorative stones and beads.
          </p>
        </div>
      </section>

      {/* Main Listing Viewport */}
      <div className="container-lux catalog-layout-grid">
        {/* Desktop Sidebar Filters */}
        <aside className="catalog-sidebar-filters">
          <div className="sidebar-filter-header">
            <span className="filter-panel-title">
              <Filter size={16} /> Filters
            </span>
            {hasActiveFilters && (
              <button className="reset-filter-btn" onClick={handleResetFilters}>
                <RotateCcw size={12} /> Reset
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="filter-group-card">
            <h4>Category</h4>
            <div className="filter-options-list">
              {['All', 'Necklaces', 'Earrings', 'Rings', 'Bracelets', 'Bangles', 'Pendants', 'Jewellery Sets', 'Accessories'].map((cat) => (
                <label key={cat} className="filter-radio-label">
                  <input
                    type="radio"
                    name="category"
                    checked={catalogFilters.category === cat}
                    onChange={() => setCatalogFilters((prev) => ({ ...prev, category: cat }))}
                  />
                  <span>{cat}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Metal Filter */}
          <div className="filter-group-card">
            <h4>Metal &amp; Purity</h4>
            <div className="filter-options-list">
              {['All', 'Gold-Tone', 'Rose Gold-Tone', 'Silver-Tone'].map((metal) => (
                <label key={metal} className="filter-radio-label">
                  <input
                    type="radio"
                    name="metal"
                    checked={catalogFilters.metal === metal}
                    onChange={() => setCatalogFilters((prev) => ({ ...prev, metal }))}
                  />
                  <span>{metal}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Occasion Filter */}
          <div className="filter-group-card">
            <h4>Occasion</h4>
            <div className="filter-options-list">
              {['All', 'Everyday', 'Workwear', 'Party', 'Festive', 'Bridal'].map((occ) => (
                <label key={occ} className="filter-radio-label">
                  <input
                    type="radio"
                    name="occasion"
                    checked={catalogFilters.occasion === occ}
                    onChange={() => setCatalogFilters((prev) => ({ ...prev, occasion: occ }))}
                  />
                  <span>{occ}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range Slider */}
          <div className="filter-group-card">
            <h4>Price Range</h4>
            <div className="price-slider-display">
              <span>Up to ₹{catalogFilters.maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min="1000"
              max="15000"
              step="500"
              value={catalogFilters.maxPrice}
              onChange={(e) =>
                setCatalogFilters((prev) => ({ ...prev, maxPrice: parseInt(e.target.value, 10) }))
              }
              className="range-input-lux"
            />
            <div className="range-bounds-text">
              <span>₹1,000</span>
              <span>₹15,000</span>
            </div>
          </div>

          {/* In Stock Only Checkbox */}
          <div className="filter-group-card checkbox-card">
            <label className="filter-checkbox-label">
              <input
                type="checkbox"
                checked={catalogFilters.inStockOnly}
                onChange={(e) =>
                  setCatalogFilters((prev) => ({ ...prev, inStockOnly: e.target.checked }))
                }
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Products Grid Content Area */}
        <main className="catalog-content-main">
          {/* Top Control Bar: Active Filter Pills, Results Count, Sorting */}
          <div className="catalog-toolbar-row">
            <div className="toolbar-left-info">
              <span className="results-count-bold">
                Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'Design' : 'Designs'}
              </span>
              {catalogFilters.searchQuery && (
                <span className="search-query-tag">Search: "{catalogFilters.searchQuery}"</span>
              )}
            </div>

            <div className="toolbar-right-actions">
              {/* Mobile Filter Button */}
              <button
                className="mobile-open-filters-btn"
                onClick={() => setIsMobileFilterDrawerOpen(true)}
              >
                <SlidersHorizontal size={15} /> Filters ({hasActiveFilters ? 'Active' : 'All'})
              </button>

              {/* Sorting Selector */}
              <div className="sort-dropdown-wrap">
                <label htmlFor="sort-select" className="sort-label">Sort by:</label>
                <select
                  id="sort-select"
                  value={catalogFilters.sort}
                  onChange={(e) => setCatalogFilters((prev) => ({ ...prev, sort: e.target.value }))}
                  className="sort-select-lux"
                >
                  <option value="featured">Featured Atelier</option>
                  <option value="newest">Newest Arrivals</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Customer Rating</option>
                </select>
              </div>
            </div>
          </div>

          {/* Active Filter Pills Bar */}
          {hasActiveFilters && (
            <div className="active-filter-chips-row">
              {catalogFilters.category !== 'All' && (
                <span className="active-chip">
                  Category: {catalogFilters.category}
                  <X size={13} onClick={() => setCatalogFilters((prev) => ({ ...prev, category: 'All' }))} />
                </span>
              )}
              {catalogFilters.collection !== 'All' && (
                <span className="active-chip">
                  Collection: {catalogFilters.collection}
                  <X size={13} onClick={() => setCatalogFilters((prev) => ({ ...prev, collection: 'All' }))} />
                </span>
              )}
              {catalogFilters.metal !== 'All' && (
                <span className="active-chip">
                  Metal: {catalogFilters.metal}
                  <X size={13} onClick={() => setCatalogFilters((prev) => ({ ...prev, metal: 'All' }))} />
                </span>
              )}
              {catalogFilters.maxPrice < 15000 && (
                <span className="active-chip">
                  Under ₹{catalogFilters.maxPrice.toLocaleString('en-IN')}
                  <X size={13} onClick={() => setCatalogFilters((prev) => ({ ...prev, maxPrice: 15000 }))} />
                </span>
              )}
              <button className="clear-all-text-btn" onClick={handleResetFilters}>
                Clear All
              </button>
            </div>
          )}

          {/* Product Cards Grid or Empty State */}
          {filteredProducts.length > 0 ? (
            <div className="catalog-products-grid">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-catalog-state">
              <Search size={44} className="empty-icon" />
              <h3>No matching jewels found</h3>
              <p>We couldn't find any designs matching your selected filters. Try broadening your criteria or reset filters.</p>
              <button className="btn-lux-primary" onClick={handleResetFilters}>
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filters Slide-in Modal */}
      {isMobileFilterDrawerOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setIsMobileFilterDrawerOpen(false)}>
          <aside className="mobile-drawer-panel filter-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-drawer-header">
              <h3>Filter Designs</h3>
              <button onClick={() => setIsMobileFilterDrawerOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="mobile-filter-body">
              {/* Category */}
              <div className="filter-group-card">
                <h4>Category</h4>
                <div className="filter-options-list">
                  {['All', 'Anti-Tarnish', 'Artificial Flower', 'Jewellery'].map((cat) => (
                    <label key={cat} className="filter-radio-label">
                      <input
                        type="radio"
                        name="mob-cat"
                        checked={catalogFilters.category === cat}
                        onChange={() => setCatalogFilters((prev) => ({ ...prev, category: cat }))}
                      />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div className="filter-group-card">
                <h4>Max Price: ₹{catalogFilters.maxPrice.toLocaleString('en-IN')}</h4>
                <input
                  type="range"
                  min="1000"
                  max="15000"
                  step="500"
                  value={catalogFilters.maxPrice}
                  onChange={(e) =>
                    setCatalogFilters((prev) => ({ ...prev, maxPrice: parseInt(e.target.value, 10) }))
                  }
                  className="range-input-lux"
                />
              </div>
            </div>

            <div className="mobile-filter-footer">
              <button className="reset-filter-btn" onClick={handleResetFilters}>
                Reset All
              </button>
              <button
                className="btn-lux-primary"
                onClick={() => setIsMobileFilterDrawerOpen(false)}
              >
                Apply ({filteredProducts.length} Results)
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
