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
    freeShippingThreshold,
    amountToFreeShipping,
    shippingFee,
    discountAmount,
    appliedCoupon,
    orderTotal,
    removeFromCart,
    updateQuantity,
    applyCoupon,
    removeCoupon,
    isCartOpen,
    setIsCartOpen,
    navigate
  } = useStore();

  const [couponInput, setCouponInput] = useState('');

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

  const freeShippingProgress = Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100));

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

        {/* Free Shipping Progress Indicator */}
        <div className="free-shipping-progress-banner">
          {amountToFreeShipping > 0 ? (
            <p className="shipping-hint-text">
              Add <strong>₹{amountToFreeShipping.toLocaleString('en-IN')}</strong> more to unlock <strong>FREE Express Delivery</strong>!
            </p>
          ) : (
            <p className="shipping-hint-text unlocked">
              <Sparkles size={14} className="gold-spark" /> You unlocked <strong>FREE Insured Express Delivery</strong>!
            </p>
          )}
          <div className="shipping-progress-bar-track">
            <div
              className="shipping-progress-bar-fill"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        {/* Cart Items List */}
        <div className="cart-items-scroll-viewport">
          {cart.length > 0 ? (
            <div className="cart-items-list">
              {cart.map((item) => (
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
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          aria-label="Increase quantity"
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
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-cart-state">
              <ShoppingBag size={48} className="empty-bag-icon" />
              <h4>Your Shopping Bag is Empty</h4>
              <p>Explore our curated collections of anti-tarnish 18K gold and precious tourmalines.</p>
              <button
                className="btn-lux-primary"
                onClick={() => { setIsCartOpen(false); navigate('catalog'); }}
              >
                Explore Collections
              </button>
            </div>
          )}
        </div>

        {/* Cart Drawer Footer (Coupons, Breakdown, Checkout) */}
        {cart.length > 0 && (
          <div className="cart-drawer-footer">
            {/* Promo Code Form */}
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
                    placeholder="Coupon code (e.g. AAZHI10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                  />
                  <button type="submit">Apply</button>
                </form>
              )}
            </div>

            {/* Price Breakdown */}
            <div className="cart-breakdown-table">
              <div className="breakdown-row">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="breakdown-row discount">
                  <span>Privilege Discount</span>
                  <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="breakdown-row">
                <span>Insured Express Shipping</span>
                <span>{shippingFee === 0 ? <strong className="free-text">FREE</strong> : `₹${shippingFee}`}</span>
              </div>
              <div className="breakdown-row total-row">
                <span>Grand Total</span>
                <span>₹{orderTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Checkout Action Button */}
            <button className="cart-checkout-btn" onClick={handleProceedCheckout}>
              Proceed to Secure Checkout <ArrowRight size={16} />
            </button>

            <div className="cart-security-reassurance">
              <ShieldCheck size={14} /> 256-Bit Encrypted &bull; 15-Day Return Guarantee
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
