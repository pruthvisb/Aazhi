import React, { useState, useEffect, useRef } from 'react';
import { 
  Star, 
  Heart, 
  ShoppingBag, 
  Sparkles, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  MapPin, 
  Share2, 
  Check, 
  Droplets,
  ChevronRight,
  ArrowLeft
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

export default function ProductDetailPage() {
  const { 
    selectedProductId, 
    products, 
    addToCart, 
    getProductStock,
    toggleWishlist, 
    isInWishlist, 
    navigate, 
    goBack,
    showToast 
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const sizeOptionsByCategory = {
    Rings: ['Indian Size 12', 'Indian Size 14', 'Indian Size 16', 'Indian Size 18'],
    Bangles: ['Size 2.4', 'Size 2.6', 'Size 2.8'],
    Bracelets: ['6.5 Inch', '7.0 Inch (Standard)', '7.5 Inch'],
    Earrings: ['Standard Push-Back'],
    'Jewellery Sets': ['Standard Adjustable Set']
  };
  const sizeOptions = sizeOptionsByCategory[product.category] || [
    'Petite (14-16 Inch)',
    'Standard (16-18 Inch)',
    'Princess (18-20 Inch)'
  ];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedMetal, setSelectedMetal] = useState(product.metal || 'Gold-Tone Finish');
  const [selectedSize, setSelectedSize] = useState(sizeOptions[0]);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null); // null | { available: boolean, message: string }
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'specs' | 'care' | 'shipping'
  const [showStickyBar, setShowStickyBar] = useState(true);
  const detailsSectionRef = useRef(null);

  useEffect(() => {
    const updateStickyVisibility = () => {
      const el = detailsSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const hideThreshold = window.innerHeight - 130;
      setShowStickyBar(rect.bottom > hideThreshold);
    };

    updateStickyVisibility();
    window.addEventListener('scroll', updateStickyVisibility, { passive: true });
    window.addEventListener('resize', updateStickyVisibility);
    return () => {
      window.removeEventListener('scroll', updateStickyVisibility);
      window.removeEventListener('resize', updateStickyVisibility);
    };
  }, [product.id]);

  const isFavorited = isInWishlist(product.id);
  const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.primaryImage];
  const stockQty = getProductStock(product);
  const isOutOfStock = stockQty === 0 || product.inStock === false;

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (/^\d{6}$/.test(cleanPin)) {
      setPincodeStatus({
        available: true,
        message: `We ship across India from Coimbatore (641654). Orders dispatch in 1–3 days; delivery fee to ${cleanPin} is calculated by location.`
      });
    } else {
      setPincodeStatus({
        available: false,
        message: 'Please enter a valid 6-digit Indian PIN code (e.g. 641654, 600001, 560001).'
      });
    }
  };

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, 1, { metal: selectedMetal, size: selectedSize });
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    const added = addToCart(product, 1, { metal: selectedMetal, size: selectedSize });
    if (added !== false) navigate('checkout');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Discover ${product.name} on Aazhi`,
        url: window.location.href
      }).catch(() => {});
    } else {
      showToast('Product link copied to clipboard.');
    }
  };

  // Related products from same category or collection
  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection))
    .slice(0, 4);

  return (
    <div className="product-detail-page-wrapper">
      {/* Breadcrumbs */}
      <div className="breadcrumb-strip">
        <div className="container-lux breadcrumb-flex">
          <button
            type="button"
            className="pdp-back-btn"
            onClick={() => goBack('catalog')}
            aria-label="Go back"
          >
            <ArrowLeft size={14} /> Back
          </button>
          <button onClick={() => navigate('home')}>Home</button>
          <span>/</span>
          <button onClick={() => navigate('catalog', null, { category: product.category })}>
            {product.category}
          </button>
          <span>/</span>
          <span className="current-crumb">{product.name}</span>
        </div>
      </div>

      <div className="container-lux pdp-main-grid" ref={detailsSectionRef}>
        {/* Left Column: Product Image Gallery */}
        <div className="pdp-gallery-col">
          <div className="pdp-thumbnails-list">
            {gallery.map((img, idx) => (
              <button
                key={idx}
                className={`thumb-btn ${activeImageIdx === idx ? 'active-thumb' : ''}`}
                onClick={() => setActiveImageIdx(idx)}
              >
                <img src={img} alt={`${product.name} angle ${idx + 1}`} />
              </button>
            ))}
          </div>

          <div className="pdp-main-image-viewport">
            {product.badge && (
              <span className="pdp-badge-pill">{product.badge}</span>
            )}
            <img
              src={gallery[activeImageIdx] || product.primaryImage}
              alt={product.name}
              className="pdp-featured-img"
            />
          </div>
        </div>

        {/* Right Column: Product Specifications & Purchase Controls */}
        <div className="pdp-details-col">
          {/* Header Info */}
          <div className="pdp-header-block">
            <div className="pdp-category-sku-row">
              <span className="pdp-cat-label">{product.category} &bull; {product.collection}</span>
              <span className="pdp-sku-label">SKU: {product.sku}</span>
            </div>

            <h1 className="pdp-title">{product.name}</h1>
            <p className="pdp-subtitle">{product.subtitle}</p>

            {product.rating > 0 && product.reviewCount > 0 && (
              <div className="pdp-ratings-row">
                <div className="stars-cluster">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={15}
                      fill={i < Math.floor(product.rating) ? '#C99A55' : 'none'}
                      stroke="#C99A55"
                    />
                  ))}
                </div>
                <span className="rating-score">{product.rating}</span>
                <span className="reviews-link">({product.reviewCount} Verified Reviews)</span>
              </div>
            )}
          </div>

          {/* Pricing Row */}
          <div className="pdp-price-box">
            <div className="pdp-price-stack">
              <span className="pdp-current-price">₹{product.price.toLocaleString('en-IN')}</span>
              {product.originalPrice && (
                <span className="pdp-old-price">₹{product.originalPrice.toLocaleString('en-IN')}</span>
              )}
              {product.discountPercent > 0 && (
                <span className="pdp-discount-tag">{product.discountPercent}% OFF</span>
              )}
            </div>
            <span className="pdp-tax-note">Inclusive of all taxes &bull; Complimentary Insured Pan-India Express</span>
            {isOutOfStock ? (
              <p className="pdp-stock-pill out">Out of Stock</p>
            ) : stockQty !== null ? (
              <p className={`pdp-stock-pill ${stockQty <= 5 ? 'low' : 'in'}`}>
                {stockQty <= 5 ? `Only ${stockQty} left in stock` : `${stockQty} available in stock`}
              </p>
            ) : null}
          </div>

          {/* Metal Finish Selector */}
          <div className="pdp-option-section">
            <div className="option-title-row">
              <span className="option-label">Finish:</span>
              <span className="option-value-selected">{selectedMetal}</span>
            </div>
            <div className="metal-swatches-row">
              {['Gold-Tone Finish', 'Rose Gold-Tone', 'Silver-Tone'].map((metal) => (
                <button
                  key={metal}
                  className={`metal-swatch-btn ${selectedMetal === metal ? 'active-swatch' : ''}`}
                  onClick={() => setSelectedMetal(metal)}
                >
                  <span className={`swatch-circle ${metal.toLowerCase().replace(/[\s-]/g, '')}`} />
                  <span>{metal}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Size / Length Selector */}
          <div className="pdp-option-section">
            <div className="option-title-row">
              <span className="option-label">Size / Drape:</span>
              <span className="option-value-selected">{selectedSize}</span>
            </div>
            <div className="size-buttons-row">
              {sizeOptions.map((size) => (
                <button
                  key={size}
                  className={`size-pill-btn ${selectedSize === size ? 'active-size' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Purchase Actions (Add to Cart & Buy Now hidden on mobile; shown in sticky bar) */}
          <div className="pdp-purchase-actions-block">
            <button className="btn-pdp-add-bag" onClick={handleAddToCart} disabled={isOutOfStock}>
              <ShoppingBag size={18} /> {isOutOfStock ? 'OUT OF STOCK' : 'ADD TO CART'}
            </button>

            <button className="btn-pdp-buy-now" onClick={handleBuyNow} disabled={isOutOfStock}>
              BUY NOW
            </button>

            <button
              className={`btn-pdp-wishlist ${isFavorited ? 'favorited' : ''}`}
              onClick={() => toggleWishlist(product.id)}
              aria-label="Wishlist"
              title="Save to Wishlist"
            >
              <Heart size={20} fill={isFavorited ? '#052E23' : 'none'} stroke={isFavorited ? '#052E23' : '#14211D'} />
            </button>

            <button className="btn-pdp-share" onClick={handleShare} aria-label="Share Design" title="Share">
              <Share2 size={18} />
            </button>
          </div>

          {/* PIN Code Delivery Checker */}
          <div className="pdp-pincode-card">
            <div className="pincode-title-row">
              <MapPin size={16} className="pin-icon" />
              <span>Check Delivery Availability:</span>
            </div>
            <form className="pincode-input-row" onSubmit={handlePincodeCheck}>
              <input
                type="text"
                placeholder="Enter 6-digit Indian PIN code"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                aria-label="PIN Code"
              />
              <button type="submit" className="pincode-check-btn">
                Check
              </button>
            </form>
            {pincodeStatus && (
              <p className={`pincode-status-msg ${pincodeStatus.available ? 'available' : 'unavailable'}`}>
                {pincodeStatus.message}
              </p>
            )}
          </div>

          {/* Luxury Guarantees Strip */}
          <div className="pdp-guarantees-strip">
            <div className="guarantee-cell">
              <ShieldCheck size={20} />
              <div>
                <strong>Shipping Across India</strong>
                <span>Dispatched in 1–3 days</span>
              </div>
            </div>
            <div className="guarantee-cell">
              <Droplets size={20} />
              <div>
                <strong>UPI &amp; Card Checkout</strong>
                <span>Calculated by location</span>
              </div>
            </div>
            <div className="guarantee-cell">
              <RotateCcw size={20} />
              <div>
                <strong>No Return / Exchange</strong>
                <span>Opening video mandatory for claims</span>
              </div>
            </div>
          </div>

          {/* Accordion Tabs for Details, Specs, Care & Shipping */}
          <div className="pdp-accordions-block">
            <div className="tab-headers-row">
              <button
                className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                onClick={() => setActiveTab('details')}
              >
                Description
              </button>
              <button
                className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
                onClick={() => setActiveTab('specs')}
              >
                Specifications
              </button>
              <button
                className={`tab-btn ${activeTab === 'care' ? 'active' : ''}`}
                onClick={() => setActiveTab('care')}
              >
                Care Guide
              </button>
              <button
                className={`tab-btn ${activeTab === 'shipping' ? 'active' : ''}`}
                onClick={() => setActiveTab('shipping')}
              >
                Shipping &amp; Returns
              </button>
            </div>

            <div className="tab-body-card">
              {activeTab === 'details' && (
                <div className="tab-pane-content">
                  <p>{product.description}</p>
                  <ul className="details-checklist">
                    <li><Check size={14} /> Anti-tarnish finish with simple decorative stones/beads</li>
                    <li><Check size={14} /> Lightweight, affordable everyday &amp; gifting design</li>
                    <li><Check size={14} /> Custom orders available for particular products</li>
                    <li><Check size={14} /> Checked carefully before dispatch from Coimbatore</li>
                  </ul>
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="tab-pane-content specs-table">
                  <div className="spec-row">
                    <span className="spec-label">Metal Purity</span>
                    <span className="spec-val">{product.purity}</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Finish / Material</span>
                    <span className="spec-val">{product.metal}</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Decorative Stones / Beads</span>
                    <span className="spec-val">{product.stone}</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Approx Gross Weight</span>
                    <span className="spec-val">{product.weight}</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Dimensions</span>
                    <span className="spec-val">{product.dimensions}</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Style / Occasion</span>
                    <span className="spec-val">{product.style} &bull; {product.occasion}</span>
                  </div>
                </div>
              )}

              {activeTab === 'care' && (
                <div className="tab-pane-content">
                  <p>Our anti-tarnish technology allows complete daily immersion in water, workouts, and swimming. To maintain maximum starlight lustre:</p>
                  <ul className="details-checklist">
                    <li><Check size={14} /> Wipe gently with our provided microfibre jewellery cloth after long wear.</li>
                    <li><Check size={14} /> Clean with mild soapy lukewarm water if residue accumulates.</li>
                    <li><Check size={14} /> Store in the velvet travel roll to prevent scratches with harder stones.</li>
                  </ul>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="tab-pane-content">
                  <ul className="details-checklist">
                    <li><Check size={14} /> Shipping across India from Coimbatore (PIN 641654).</li>
                    <li><Check size={14} /> Handling time: 1–3 days; delivery charge calculated by location.</li>
                    <li><Check size={14} /> No return or exchange. An opening video is mandatory for any claims.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products Section */}
      {relatedProducts.length > 0 && (
        <section className="pdp-related-section">
          <div className="container-lux">
            <div className="section-title-lockup">
              <span className="section-eyebrow-tag">CURATED COMPLEMENTS</span>
              <h2 className="section-heading-primary">Complete The Look</h2>
              <p className="section-heading-sub">
                Complementary anti-tarnish pieces and accessories from Aazhi.
              </p>
            </div>

            <div className="products-showcase-grid">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
      {/* Sticky Mobile Purchase Bar (visible <= 768px while viewing product details) */}
      <div
        className={`mobile-sticky-pdp-bar ${!showStickyBar ? 'is-hidden' : ''}`}
        aria-hidden={!showStickyBar}
      >
        <div className="msp-price">
          <span>Price</span>
          <strong>₹{product.price.toLocaleString('en-IN')}</strong>
        </div>
        <button type="button" className="msp-add" onClick={handleAddToCart} disabled={isOutOfStock}>
          <ShoppingBag size={16} /> {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
        <button type="button" className="msp-buy" onClick={handleBuyNow} disabled={isOutOfStock}>
          Buy Now
        </button>
      </div>
    </div>
  );
}
