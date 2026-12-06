import React, { useState } from 'react';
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
  Plus,
  Minus
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

export default function ProductDetailPage() {
  const { 
    selectedProductId, 
    products, 
    addToCart, 
    toggleWishlist, 
    isInWishlist, 
    navigate, 
    showToast 
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) || products[0];

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedMetal, setSelectedMetal] = useState(product.metal || '18K Rose Gold');
  const [selectedSize, setSelectedSize] = useState('Standard (16-18 Inch)');
  const [quantity, setQuantity] = useState(1);
  const [pincode, setPincode] = useState('');
  const [pincodeStatus, setPincodeStatus] = useState(null); // null | { available: boolean, message: string }
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'specs' | 'care' | 'shipping'

  const isFavorited = isInWishlist(product.id);
  const gallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.primaryImage];

  const handlePincodeCheck = (e) => {
    e.preventDefault();
    const cleanPin = pincode.trim();
    if (/^\d{6}$/.test(cleanPin)) {
      setPincodeStatus({
        available: true,
        message: `Delivery available to ${cleanPin} in 2-3 business days. Cash on Delivery (COD) & Free Express Shipping available!`
      });
    } else {
      setPincodeStatus({
        available: false,
        message: 'Please enter a valid 6-digit Indian PIN code (e.g. 600001, 110001, 400001).'
      });
    }
  };

  const handleAddToCart = () => {
    addToCart(product, quantity, { metal: selectedMetal, size: selectedSize });
  };

  const handleBuyNow = () => {
    addToCart(product, quantity, { metal: selectedMetal, size: selectedSize });
    navigate('checkout');
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Discover ${product.name} on AAZHI Haute Joaillerie`,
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
          <button onClick={() => navigate('home')}>Home</button>
          <span>/</span>
          <button onClick={() => navigate('catalog', null, { category: product.category })}>
            {product.category}
          </button>
          <span>/</span>
          <span className="current-crumb">{product.name}</span>
        </div>
      </div>

      <div className="container-lux pdp-main-grid">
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
              <span className="reviews-link">({product.reviewCount} Verified Connoisseur Reviews)</span>
            </div>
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
          </div>

          {/* Metal Finish Selector */}
          <div className="pdp-option-section">
            <div className="option-title-row">
              <span className="option-label">Metal Purity &amp; Finish:</span>
              <span className="option-value-selected">{selectedMetal}</span>
            </div>
            <div className="metal-swatches-row">
              {['18K Rose Gold', '18K Champagne Gold', '925 Sterling Silver'].map((metal) => (
                <button
                  key={metal}
                  className={`metal-swatch-btn ${selectedMetal === metal ? 'active-swatch' : ''}`}
                  onClick={() => setSelectedMetal(metal)}
                >
                  <span className={`swatch-circle ${metal.toLowerCase().replace(/[\s\dK]/g, '')}`} />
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
              {['Standard (16-18 Inch)', 'Petite (14-16 Inch)', 'Princess (18-20 Inch)'].map((size) => (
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

          {/* Quantity & CTA Buttons */}
          <div className="pdp-purchase-actions-block">
            <div className="quantity-counter-box">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                <Minus size={14} />
              </button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity((q) => q + 1)} aria-label="Increase quantity">
                <Plus size={14} />
              </button>
            </div>

            <button className="btn-pdp-add-bag" onClick={handleAddToCart}>
              <ShoppingBag size={18} /> ADD TO CART
            </button>

            <button className="btn-pdp-buy-now" onClick={handleBuyNow}>
              BUY NOW
            </button>

            <button
              className={`btn-pdp-wishlist ${isFavorited ? 'favorited' : ''}`}
              onClick={() => toggleWishlist(product.id)}
              aria-label="Wishlist"
              title="Save to Wishlist"
            >
              <Heart size={20} fill={isFavorited ? '#4A080F' : 'none'} stroke={isFavorited ? '#4A080F' : '#292323'} />
            </button>

            <button className="btn-pdp-share" onClick={handleShare} aria-label="Share Design" title="Share">
              <Share2 size={18} />
            </button>
          </div>

          {/* PIN Code Delivery Checker */}
          <div className="pdp-pincode-card">
            <div className="pincode-title-row">
              <MapPin size={16} className="pin-icon" />
              <span>Check Delivery &amp; COD Availability:</span>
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
                <strong>18K Anti-Tarnish Gold</strong>
                <span>1-Year Colour Warranty</span>
              </div>
            </div>
            <div className="guarantee-cell">
              <Droplets size={20} />
              <div>
                <strong>100% Water &amp; Sweat Proof</strong>
                <span>Wear in shower &amp; swim</span>
              </div>
            </div>
            <div className="guarantee-cell">
              <RotateCcw size={20} />
              <div>
                <strong>15-Day Easy Exchange</strong>
                <span>Hassle-free doorstep pickup</span>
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
                    <li><Check size={14} /> BIS 750 Hallmarked Authentic 18K Precious Gold finish</li>
                    <li><Check size={14} /> Sealed with Anti-Tarnish Electrophoretic Nanocoating</li>
                    <li><Check size={14} /> Certified Nickel-Free, Lead-Free &amp; Hypoallergenic</li>
                    <li><Check size={14} /> Delivered in Maison Aazhi Burgundy Keepsake Velvet Casket</li>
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
                    <span className="spec-label">Precious Metal</span>
                    <span className="spec-val">{product.metal}</span>
                  </div>
                  <div className="spec-row">
                    <span className="spec-label">Primary Gemstone</span>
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
                    <li><Check size={14} /> Complimentary insured express shipping on all orders across India.</li>
                    <li><Check size={14} /> Dispatched within 24 hours via BlueDart Air / Delhivery Express.</li>
                    <li><Check size={14} /> 15-Day hassle-free return or exchange with complimentary reverse pickup.</li>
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
                Harmonious designs crafted in identical 18K rose gold and champagne gold finishes.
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
    </div>
  );
}
