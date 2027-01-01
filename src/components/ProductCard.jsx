import React, { useState } from 'react';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { TiltCard3D } from './ScrollScene3D';

export default function ProductCard({ product }) {
  const { navigate, addToCart, getProductStock, toggleWishlist, isInWishlist, setQuickViewProduct } = useStore();
  const [isHovered, setIsHovered] = useState(false);

  const isFavorited = isInWishlist(product.id);
  const stockQty = getProductStock(product);
  const isOutOfStock = stockQty === 0 || product.inStock === false;

  const handleCardClick = () => {
    navigate('product-detail', product.id);
  };

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(product, 1, { metal: product.metal });
  };

  const handleToggleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  const handleQuickView = (e) => {
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  return (
    <TiltCard3D maxTilt={8} className="product-tilt-wrap">
      <article
        className="luxury-product-card"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleCardClick}
      >
      {/* Product Image Stage */}
      <div className="product-media-stage">
        {/* Badges Stack */}
        <div className="product-badges-stack">
          {product.badge && (
            <span className="badge-pill badge-primary-lux">{product.badge}</span>
          )}
          {product.discountPercent > 0 && (
            <span className="badge-pill badge-discount-lux">{product.discountPercent}% OFF</span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          className={`card-wishlist-action ${isFavorited ? 'active-favorited' : ''}`}
          onClick={handleToggleWishlist}
          aria-label={isFavorited ? 'Remove from Wishlist' : 'Save to Wishlist'}
          title="Wishlist"
        >
          <Heart size={16} fill={isFavorited ? '#052E23' : 'none'} stroke={isFavorited ? '#052E23' : '#14211D'} />
        </button>

        {/* Primary and Hover Image Flip */}
        <div className="image-flip-viewport">
          <img
            src={isHovered && product.secondaryImage ? product.secondaryImage : product.primaryImage}
            alt={product.name}
            className="product-card-img"
          />
        </div>

        {/* Quick Action Overlay (Quick View) */}
        <div className="card-hover-actions-overlay">
          <button className="card-action-btn quickview-action" onClick={handleQuickView}>
            <Eye size={13} /> Quick View
          </button>
        </div>
      </div>

      {/* Product Information Body */}
      <div className="product-card-info">
        <div className="card-metal-rating-row">
          <span className="card-metal-purity">{product.metal}</span>
          {product.rating > 0 && product.reviewCount > 0 ? (
            <div className="card-rating-stars">
              <Star size={12} fill="#C99A55" stroke="#C99A55" />
              <span>{product.rating}</span>
              <span className="review-num">({product.reviewCount})</span>
            </div>
          ) : (
            <span
              className={`card-stock-pill ${
                isOutOfStock ? 'out' : stockQty !== null && stockQty <= 5 ? 'low' : 'in'
              }`}
            >
              {isOutOfStock
                ? 'Out of Stock'
                : stockQty !== null && stockQty <= 5
                ? `Only ${stockQty} left`
                : 'In Stock'}
            </span>
          )}
        </div>

        <h3 className="card-product-title">{product.name}</h3>
        <p className="card-product-subtitle">{product.subtitle}</p>

        <div className="card-price-action-row">
          <div className="price-tag-stack">
            <span className="price-current">₹{product.price.toLocaleString('en-IN')}</span>
            {product.originalPrice && (
              <span className="price-original">₹{product.originalPrice.toLocaleString('en-IN')}</span>
            )}
          </div>

          <button
            className="card-add-to-bag-btn"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label={isOutOfStock ? 'Out of Stock' : 'Add to Shopping Bag'}
            title={isOutOfStock ? 'Out of Stock' : 'Add to Shopping Bag'}
          >
            <ShoppingBag size={14} /> {isOutOfStock ? 'Sold Out' : 'Add'}
          </button>
        </div>
      </div>
      </article>
    </TiltCard3D>
  );
}
