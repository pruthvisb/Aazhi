import React, { useState } from 'react';
import { X, Star, ShoppingBag, Sparkles, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, isInWishlist, navigate } = useStore();
  const [selectedMetal, setSelectedMetal] = useState('18K Rose Gold');

  if (!quickViewProduct) return null;

  const isFavorited = isInWishlist(quickViewProduct.id);

  const handleAddToCart = () => {
    addToCart(quickViewProduct, 1, { metal: selectedMetal });
    setQuickViewProduct(null);
  };

  const handleOpenPDP = () => {
    navigate('product-detail', quickViewProduct.id);
    setQuickViewProduct(null);
  };

  return (
    <div className="quickview-modal-overlay" onClick={() => setQuickViewProduct(null)}>
      <div className="quickview-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          className="quickview-close-btn"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close"
        >
          <X size={20} />
        </button>

        <div className="quickview-content-grid">
          <div className="quickview-media-col">
            <img src={quickViewProduct.primaryImage} alt={quickViewProduct.name} />
          </div>

          <div className="quickview-info-col">
            <span className="qv-category">{quickViewProduct.category} &bull; {quickViewProduct.collection}</span>
            <h3 className="qv-title">{quickViewProduct.name}</h3>
            <p className="qv-subtitle">{quickViewProduct.subtitle}</p>

            <div className="qv-rating-row">
              <Star size={13} fill="#C99A55" stroke="#C99A55" />
              <span>{quickViewProduct.rating}</span>
              <span className="qv-reviews">({quickViewProduct.reviewCount} Reviews)</span>
            </div>

            <div className="qv-price-stack">
              <span className="qv-current-price">₹{quickViewProduct.price.toLocaleString('en-IN')}</span>
              {quickViewProduct.originalPrice && (
                <span className="qv-old-price">₹{quickViewProduct.originalPrice.toLocaleString('en-IN')}</span>
              )}
            </div>

            <p className="qv-description">{quickViewProduct.description}</p>

            <div className="qv-metal-selection">
              <label>Select Metal Finish:</label>
              <div className="qv-metal-swatches">
                {['18K Rose Gold', '18K Champagne Gold', '925 Sterling Silver'].map((m) => (
                  <button
                    key={m}
                    className={`qv-metal-pill ${selectedMetal === m ? 'selected' : ''}`}
                    onClick={() => setSelectedMetal(m)}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div className="qv-action-buttons">
              <button className="btn-qv-add-bag" onClick={handleAddToCart}>
                <ShoppingBag size={16} /> Add to Bag
              </button>

              <button
                className={`btn-qv-wishlist ${isFavorited ? 'favorited' : ''}`}
                onClick={() => toggleWishlist(quickViewProduct.id)}
                title="Wishlist"
              >
                <Heart size={18} fill={isFavorited ? '#4A080F' : 'none'} stroke={isFavorited ? '#4A080F' : '#292323'} />
              </button>
            </div>

            <button className="btn-qv-view-full" onClick={handleOpenPDP}>
              View Complete Specifications &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
