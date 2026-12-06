import React, { useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft, 
  Lock, 
  Truck, 
  CreditCard, 
  QrCode, 
  Banknote,
  Sparkles,
  ShoppingBag
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingFee,
    orderTotal,
    appliedCoupon,
    placeOrder,
    navigate,
    user,
    showToast
  } = useStore();

  const [formData, setFormData] = useState({
    fullName: user ? user.name : 'Priya Sundaram',
    email: user ? user.email : 'priya.sundaram@example.com',
    phone: user ? user.phone : '9840123456',
    addressLine: user?.addresses?.[0]?.addressLine || 'A-402, Ocean Vista Residences, ECR Road',
    city: user?.addresses?.[0]?.city || 'Chennai',
    state: user?.addresses?.[0]?.state || 'Tamil Nadu',
    pincode: user?.addresses?.[0]?.pincode || '600041'
  });

  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'cod'
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (cart.length === 0 && !confirmedOrder) {
    return (
      <div className="empty-checkout-page container-lux">
        <ShoppingBag size={56} className="empty-icon" />
        <h2>Your Shopping Bag is empty</h2>
        <p>Please select pieces from our collections before proceeding to checkout.</p>
        <button className="btn-lux-primary" onClick={() => navigate('catalog')}>
          Explore Collections
        </button>
      </div>
    );
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCompleteOrder = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.phone || !formData.addressLine || !formData.pincode) {
      showToast('Please complete all required delivery fields.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      const order = placeOrder({
        address: {
          name: formData.fullName,
          addressLine: formData.addressLine,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
          phone: formData.phone
        },
        paymentMethod: paymentMethod === 'upi' ? 'UPI (Instant QR / PhonePe / GPay)' : paymentMethod === 'card' ? 'Credit / Debit Card' : 'Cash on Delivery (COD)'
      });
      setConfirmedOrder(order);
      setIsSubmitting(false);
    }, 1200);
  };

  // Order Success Screen
  if (confirmedOrder) {
    return (
      <div className="order-confirmation-page container-lux">
        <div className="confirmation-card-lux">
          <div className="success-icon-badge">
            <CheckCircle2 size={48} />
          </div>

          <span className="confirmation-kicker">HAUTE JOAILLERIE DISPATCH</span>
          <h1 className="confirmation-title">Order Confirmed</h1>
          <p className="confirmation-subtitle">
            Thank you, {confirmedOrder.address.name}. Your atelier order has been placed with reverence.
          </p>

          <div className="order-receipt-summary-box">
            <div className="receipt-meta-row">
              <div>
                <span className="receipt-label">Order Reference</span>
                <span className="receipt-val">#{confirmedOrder.orderId}</span>
              </div>
              <div>
                <span className="receipt-label">Date</span>
                <span className="receipt-val">{confirmedOrder.date}</span>
              </div>
              <div>
                <span className="receipt-label">Payment Method</span>
                <span className="receipt-val">{confirmedOrder.paymentMethod}</span>
              </div>
              <div>
                <span className="receipt-label">Estimated Delivery</span>
                <span className="receipt-val">3-4 Business Days</span>
              </div>
            </div>

            <div className="receipt-shipping-address">
              <strong>Delivery Destination:</strong>
              <p>
                {confirmedOrder.address.name}, {confirmedOrder.address.addressLine}, {confirmedOrder.address.city}, {confirmedOrder.address.state} - {confirmedOrder.address.pincode}. Phone: {confirmedOrder.address.phone}
              </p>
            </div>

            <div className="receipt-items-list">
              {confirmedOrder.items.map((item, idx) => (
                <div key={idx} className="receipt-item-row">
                  <div className="receipt-item-thumb">
                    <img src={item.product.primaryImage} alt={item.product.name} />
                  </div>
                  <div className="receipt-item-info">
                    <h5>{item.product.name}</h5>
                    <span>Qty: {item.quantity} &bull; {item.variant?.metal || item.product.metal}</span>
                  </div>
                  <span className="receipt-item-cost">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <div className="receipt-total-breakdown">
              <div className="r-row">
                <span>Subtotal</span>
                <span>₹{confirmedOrder.subtotal.toLocaleString('en-IN')}</span>
              </div>
              {confirmedOrder.discount > 0 && (
                <div className="r-row discount">
                  <span>Privilege Discount</span>
                  <span>-₹{confirmedOrder.discount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="r-row">
                <span>Insured Express Shipping</span>
                <span>FREE</span>
              </div>
              <div className="r-row grand-total">
                <span>Total Amount Paid</span>
                <span>₹{confirmedOrder.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

          <div className="confirmation-actions-row">
            <button className="btn-lux-primary" onClick={() => navigate('account')}>
              Track in My Orders &rarr;
            </button>
            <button className="btn-lux-secondary" onClick={() => navigate('home')}>
              Return to Boutique Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page-wrapper">
      <div className="container-lux">
        <div className="checkout-top-header">
          <button className="back-to-cart-btn" onClick={() => navigate('catalog')}>
            <ArrowLeft size={16} /> Continue Shopping
          </button>
          <div className="checkout-lock-indicator">
            <Lock size={15} /> 256-Bit SSL Encrypted Checkout
          </div>
        </div>

        <form className="checkout-layout-grid" onSubmit={handleCompleteOrder}>
          {/* Left Column: Delivery & Payment Options */}
          <div className="checkout-steps-column">
            {/* Step 1: Customer & Shipping Details */}
            <div className="checkout-card-box">
              <div className="card-box-header">
                <span className="step-num">1</span>
                <h3>Delivery Address</h3>
              </div>

              <div className="checkout-form-grid">
                <div className="form-field-group full-width">
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    required
                    value={formData.fullName}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-field-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-field-group">
                  <label htmlFor="phone">Mobile Phone (for delivery updates) *</label>
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-field-group full-width">
                  <label htmlFor="addressLine">Flat, House no., Apartment, Street *</label>
                  <input
                    id="addressLine"
                    type="text"
                    name="addressLine"
                    required
                    value={formData.addressLine}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-field-group">
                  <label htmlFor="city">City / Town *</label>
                  <input
                    id="city"
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-field-group">
                  <label htmlFor="state">State *</label>
                  <input
                    id="state"
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-field-group">
                  <label htmlFor="pincode">PIN Code *</label>
                  <input
                    id="pincode"
                    type="text"
                    name="pincode"
                    maxLength={6}
                    required
                    value={formData.pincode}
                    onChange={(e) => setFormData((prev) => ({ ...prev, pincode: e.target.value.replace(/\D/g, '') }))}
                  />
                </div>
              </div>
            </div>

            {/* Step 2: Shipping Method */}
            <div className="checkout-card-box">
              <div className="card-box-header">
                <span className="step-num">2</span>
                <h3>Shipping Method</h3>
              </div>

              <div className="shipping-option-card selected">
                <div className="ship-info">
                  <Truck size={20} className="ship-icon" />
                  <div>
                    <strong>Complimentary Insured Express Delivery</strong>
                    <p>Dispatched via BlueDart / Delhivery in tamper-proof security casket.</p>
                  </div>
                </div>
                <span className="ship-cost">{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
              </div>
            </div>

            {/* Step 3: Payment Method */}
            <div className="checkout-card-box">
              <div className="card-box-header">
                <span className="step-num">3</span>
                <h3>Select Payment Method</h3>
              </div>

              <div className="payment-options-group">
                <label className={`payment-option-tile ${paymentMethod === 'upi' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                  />
                  <div className="payment-tile-body">
                    <div className="tile-title-row">
                      <QrCode size={18} />
                      <strong>UPI (Google Pay, PhonePe, Paytm, BHIM)</strong>
                    </div>
                    <p>Instant QR code scan or direct UPI ID payment with zero transaction fees.</p>
                  </div>
                </label>

                <label className={`payment-option-tile ${paymentMethod === 'card' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                  />
                  <div className="payment-tile-body">
                    <div className="tile-title-row">
                      <CreditCard size={18} />
                      <strong>Credit / Debit Card</strong>
                    </div>
                    <p>Visa, MasterCard, RuPay &amp; American Express supported via Razorpay.</p>
                  </div>
                </label>

                <label className={`payment-option-tile ${paymentMethod === 'cod' ? 'selected' : ''}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === 'cod'}
                    onChange={() => setPaymentMethod('cod')}
                  />
                  <div className="payment-tile-body">
                    <div className="tile-title-row">
                      <Banknote size={18} />
                      <strong>Cash on Delivery (COD)</strong>
                    </div>
                    <p>Pay cash or UPI upon delivery at your doorstep.</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Right Column: Order Review & Summary */}
          <div className="checkout-summary-column">
            <div className="checkout-summary-sticky-card">
              <h3>Order Summary ({cart.length} Pieces)</h3>

              <div className="summary-items-scroll">
                {cart.map((item) => (
                  <div key={item.cartItemId} className="summary-item-row">
                    <div className="summary-item-thumb">
                      <img src={item.product.primaryImage} alt={item.product.name} />
                      <span className="item-qty-tag">{item.quantity}</span>
                    </div>
                    <div className="summary-item-meta">
                      <h5>{item.product.name}</h5>
                      <span className="summary-item-metal">{item.variant?.metal || item.product.metal}</span>
                    </div>
                    <span className="summary-item-price">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="summary-totals-table">
                <div className="s-row">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="s-row discount">
                    <span>Discount ({appliedCoupon})</span>
                    <span>-₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="s-row">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? 'FREE' : `₹${shippingFee}`}</span>
                </div>
                <div className="s-row final-total">
                  <span>Grand Total</span>
                  <span>₹{orderTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-complete-order"
              >
                {isSubmitting ? 'Securing Atelier Order...' : `Pay ₹${orderTotal.toLocaleString('en-IN')} & Place Order`}
              </button>

              <div className="checkout-guarantee-note">
                <ShieldCheck size={16} />
                <span>100% Insured Delivery &bull; 15-Day Doorstep Returns</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
