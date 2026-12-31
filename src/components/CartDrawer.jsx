import React, { useState } from 'react';
import { 
  X, 
  ShoppingBag, 
  Plus, 
  Minus, 
  Trash2, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Tag
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function CartDrawer() {
  const {
    cart,
    cartCount,
    subtotal,
    discountAmount,
    appliedCoupon,
    coupons,
    orderTotal,
    removeFromCart,
    updateQuantity,
    getProductStock,
    getProductQtyInCart,
    applyCoupon,
    removeCoupon,
    isCartOpen,
    setIsCartOpen,
    navigate
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const hasActiveCoupons = Array.isArray(coupons) && coupons.some((c) => c.active);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (couponInput) {
      applyCoupon(couponInput);
      setCouponInput('');
    }
  };

  const handleProceedCheckout = () => {
    setIsCartOpen(false);
    navigate('checkout');
  };

  return (
    <div className="cart-drawer-overlay" onClick={() => setIsCartOpen(false)}>
      <aside className="cart-drawer-panel" onClick={(e) => e.stopPropagation()}>
        {/* Drawer Header */}
        <div className="cart-drawer-header">
          <div className="cart-title-row">
            <ShoppingBag size={20} className="bag-icon" />
            <h3>Your Cart ({cartCount})</h3>
          </div>
          <button
            className="cart-close-btn"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close Cart"
          >
            <X size={20} />
          </button>
        </div>

        {/* Neutral Shipping Notice (No free-shipping or bulk-order offer active) */}
        <div className="free-shipping-progress-banner">
          <p className="shipping-hint-text">
            Ships across India (dispatched in 1–3 days) &bull; <strong>Delivery charge calculated by location</strong>
          </p>
        </div>

        {/* Cart Items List */}
        <div className="cart-items-scroll-viewport">
          {cart.length > 0 ? (
            <div className="cart-items-list">
              {cart.map((item) => {
                const maxStock = getProductStock(item.product);
                const totalSkuInCart = getProductQtyInCart(item.product.id);
                const atMaxStock = maxStock !== null && totalSkuInCart >= maxStock;
                return (
                <div key={item.cartItemId} className="cart-item-card">
                  <div className="cart-item-thumb" onClick={() => { setIsCartOpen(false); navigate('product-detail', item.product.id); }}>
                    <img src={item.product.primaryImage} alt={item.product.name} />
                  </div>

                  <div className="cart-item-details">
                    <div className="item-title-row">
                      <h4 onClick={() => { setIsCartOpen(false); navigate('product-detail', item.product.id); }}>
                        {item.product.name}
                      </h4>
                      <button
                        className="item-delete-btn"
                        onClick={() => removeFromCart(item.cartItemId)}
                        aria-label="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="item-variants-info">
                      <span>Metal: {item.variant?.metal || item.product.metal}</span>
                      {item.variant?.size && <span> &bull; Size: {item.variant.size}</span>}
                    </div>

                    <div className="item-price-quantity-row">
                      <div className="item-qty-stepper">
                        <button
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          disabled={atMaxStock}
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          aria-label="Increase quantity"
                          title={atMaxStock ? `Only ${maxStock} available in stock` : 'Increase quantity'}
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <div className="item-price-stack">
                        <span className="item-subtotal-price">
                          ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                        {item.quantity > 1 && (
                          <span className="item-unit-price">
                            (₹{item.product.price.toLocaleString('en-IN')} each)
                          </span>
                        )}
                      </div>
                    </div>
                    {maxStock !== null && (
                      <span className={`stock-limit-note ${atMaxStock ? 'maxed' : ''}`}>
                        {atMaxStock ? `Max available (${maxStock} in stock)` : `${maxStock} available in stock`}
                      </span>
                    )}
                  </div>
                </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-cart-state">
              <ShoppingBag size={48} className="empty-bag-icon" />
              <h4>Your Shopping Bag is Empty</h4>
              <p>Explore our anti-tarnish jewellery and artificial flower accessories.</p>
              <button
                className="btn-lux-primary"
                onClick={() => { setIsCartOpen(false); navigate('catalog'); }}
              >
                Explore Collections
              </button>
            </div>
          )}
        </div>

        {/* Cart Drawer Footer (Breakdown, Checkout) */}
        {cart.length > 0 && (
          <div className="cart-drawer-footer">
            {/* Show Coupon Input only when Admin has active coupons */}
            {(hasActiveCoupons || appliedCoupon) && (
              <div className="coupon-code-block">
                {appliedCoupon ? (
                  <div className="applied-coupon-pill">
                    <span className="coupon-tag-label">
                      <Tag size={13} /> {appliedCoupon} (-₹{discountAmount.toLocaleString('en-IN')})
                    </span>
                    <button className="remove-coupon-btn" onClick={removeCoupon}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <form className="coupon-input-form" onSubmit={handleApplyCoupon}>
                    <input
                      type="text"
                      placeholder="Enter coupon code"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                    />
                    <button type="submit">Apply</button>
                  </form>
                )}
              </div>
            )}

            {/* Price Breakdown */}
            <div className="cart-breakdown-table">
              <div className="breakdown-row">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="breakdown-row discount">
                  <span>Discount ({appliedCoupon})</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="breakdown-row">
                <span>Shipping</span>
                <span>Calculated by location</span>
              </div>
              <div className="breakdown-row total-row">
                <span>Estimated Total</span>
                <span>₹{orderTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button className="cart-checkout-btn" onClick={handleProceedCheckout}>
              Proceed to Secure Checkout <ArrowRight size={16} />
            </button>

            <div className="cart-security-reassurance">
              <ShieldCheck size={14} /> UPI &amp; Cards &bull; Opening video mandatory for claims
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
