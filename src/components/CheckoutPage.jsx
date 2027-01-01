import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft, 
  Lock, 
  Truck, 
  ShoppingBag,
  Plus,
  Minus,
  AlertCircle,
  MapPin
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { supabase } from '../lib/supabase';

const SAVED_CHECKOUT_KEY = 'aazhi_checkout_address_v1';

function readSavedCheckout() {
  try {
    const raw = localStorage.getItem(SAVED_CHECKOUT_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const {
    cart,
    subtotal,
    discountAmount,
    shippingFee,
    orderTotal,
    appliedCoupon,
    updateQuantity,
    getProductStock,
    getProductQtyInCart,
    placeOrder,
    saveUserAddresses,
    navigate,
    user,
    authLoading,
    showToast
  } = useStore();

  const [formData, setFormData] = useState(() => {
    const saved = readSavedCheckout();
    const firstAddr = user?.addresses?.[0] || {};
    return {
      fullName: saved.fullName || firstAddr.name || user?.name || '',
      email: saved.email || user?.email || '',
      phone: saved.phone || firstAddr.phone || user?.phone || '',
      addressLine: saved.addressLine || firstAddr.addressLine || '',
      city: saved.city || firstAddr.city || '',
      state: saved.state || firstAddr.state || '',
      pincode: saved.pincode || firstAddr.pincode || ''
    };
  });

  // Persist checkout contact/address locally as the user enters it
  useEffect(() => {
    try {
      const hasAny = Object.values(formData).some((v) => String(v || '').trim() !== '');
      if (hasAny) {
        localStorage.setItem(SAVED_CHECKOUT_KEY, JSON.stringify(formData));
      }
    } catch {}
  }, [formData]);

  // Always sync checkout email to the signed-in account email
  useEffect(() => {
    if (!user) return;
    const firstAddr = user.addresses?.[0] || {};
    setFormData((prev) => ({
      fullName: prev.fullName || firstAddr.name || user.name || '',
      email: user.email || '',
      phone: prev.phone || firstAddr.phone || user.phone || '',
      addressLine: prev.addressLine || firstAddr.addressLine || '',
      city: prev.city || firstAddr.city || '',
      state: prev.state || firstAddr.state || '',
      pincode: prev.pincode || firstAddr.pincode || ''
    }));
  }, [user]);

  const savedAddresses = Array.isArray(user?.addresses) ? user.addresses : [];

  const handleSelectSavedAddress = (addr) => {
    setFormData((prev) => ({
      ...prev,
      fullName: addr.name || prev.fullName,
      phone: addr.phone || prev.phone,
      addressLine: addr.addressLine || '',
      city: addr.city || '',
      state: addr.state || '',
      pincode: addr.pincode || ''
    }));
  };

  const persistAddressToAccount = async (details) => {
    if (!user?.id || !saveUserAddresses) return;
    const cleanLine = (details.addressLine || '').trim().toLowerCase();
    const cleanPin = (details.pincode || '').trim();
    if (!cleanLine || !cleanPin) return;

    const existing = Array.isArray(user.addresses) ? user.addresses : [];
    const alreadyExists = existing.some(
      (a) =>
        (a.addressLine || '').trim().toLowerCase() === cleanLine &&
        (a.pincode || '').trim() === cleanPin
    );
    if (alreadyExists) return;

    const nextAddresses = [
      {
        id: `addr-${Date.now()}`,
        label: existing.length === 0 ? 'Home' : `Address ${existing.length + 1}`,
        name: details.fullName.trim(),
        phone: details.phone.trim(),
        addressLine: details.addressLine.trim(),
        city: details.city.trim(),
        state: details.state.trim(),
        pincode: cleanPin
      },
      ...existing
    ];
    await saveUserAddresses(nextAddresses).catch(() => {});
  };

  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaymentActive, setIsPaymentActive] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  if (authLoading) {
    return (
      <div className="empty-checkout-page container-lux">
        <Lock size={44} className="empty-icon" />
        <h2>Checking your account...</h2>
        <p>Please wait a moment while we verify your session.</p>
      </div>
    );
  }

  if (!user && !confirmedOrder) {
    return (
      <div className="empty-checkout-page container-lux">
        <Lock size={48} className="empty-icon" />
        <h2>Sign In to Checkout</h2>
        <p>Please sign in or create an Aazhi account before placing your order. Your shopping bag stays saved.</p>
        <button
          type="button"
          className="btn-lux-primary"
          onClick={() => {
            try { sessionStorage.setItem('aazhi_return_after_auth', 'checkout'); } catch {}
            navigate('auth');
          }}
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  if (cart.length === 0 && !confirmedOrder) {
    if (isSubmitting || isPaymentActive) {
      return (
        <div className="empty-checkout-page container-lux">
          <Lock size={44} className="empty-icon" />
          <h2>Opening Secure Payment...</h2>
          <p>Please complete your payment in the Razorpay window. Do not close or refresh this page.</p>
        </div>
      );
    }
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

  const handleCompleteOrder = async (e) => {
    e.preventDefault();
    setPaymentError('');
    if (!formData.fullName || !formData.email || !formData.phone || !formData.addressLine || !formData.pincode) {
      setPaymentError('Please complete all required delivery fields.');
      showToast('Please complete all required delivery fields.');
      return;
    }

    // Save address immediately (localStorage + Supabase account when signed in)
    try {
      localStorage.setItem(SAVED_CHECKOUT_KEY, JSON.stringify(formData));
    } catch {}
    persistAddressToAccount(formData);

    setIsSubmitting(true);
    try {
      const orderItemsPayload = cart.map((item) => ({
        id: item.product.dbId || item.product.id,
        slug: item.product.slug || item.product.id,
        quantity: item.quantity
      }));

      // 1. Create a verified Razorpay order FIRST (requires signed-in Supabase session token)
      let rzpData = null;
      try {
        const sessionResp = supabase ? await supabase.auth.getSession() : { data: { session: null } };
        const accessToken = sessionResp?.data?.session?.access_token || '';
        if (!accessToken) {
          const msg = 'Please sign in again before proceeding to payment.';
          setPaymentError(msg);
          showToast(msg);
          return;
        }

        const resp = await fetch('/api/create-razorpay-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`
          },
          body: JSON.stringify({
            items: orderItemsPayload,
            couponCode: appliedCoupon || ''
          })
        });

        const contentType = resp.headers.get('content-type') || '';
        const body = contentType.includes('application/json')
          ? await resp.json().catch(() => ({}))
          : null;

        if (!resp.ok || !body?.orderId || !body?.keyId) {
          let msg = body?.error || '';
          if (resp.status === 404 && !contentType.includes('application/json')) {
            msg = 'Payment API is not running in this environment. Test checkout on your deployed Vercel URL (or via "vercel dev").';
          } else if (resp.status === 503) {
            msg = body?.error || 'Razorpay keys are not configured on Vercel yet. Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET and redeploy.';
          } else if (!msg) {
            msg = `Unable to start Razorpay payment (HTTP ${resp.status}).`;
          }
          setPaymentError(msg);
          showToast(msg);
          return;
        }
        rzpData = body;
      } catch {
        const msg = 'Could not reach the payment server. Check your connection or test on your deployed Vercel URL.';
        setPaymentError(msg);
        showToast(msg);
        return;
      }

      // 2. Load Razorpay Checkout script dynamically
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded || !window.Razorpay) {
        const msg = 'Could not load Razorpay Checkout window. Check your internet connection or ad blocker.';
        setPaymentError(msg);
        showToast(msg);
        return;
      }

      // 3. Open Razorpay Checkout modal BEFORE clearing cart or confirming order
      const options = {
        key: rzpData.keyId,
        amount: rzpData.amount,
        currency: rzpData.currency || 'INR',
        name: 'AAZHI',
        description: 'Your ocean, your elegance',
        image: '/assets/logo_emerald.jpg',
        order_id: rzpData.orderId,
        prefill: {
          name: formData.fullName,
          email: formData.email,
          contact: formData.phone
        },
        theme: {
          color: '#052E23'
        },
        handler: async (paymentResponse) => {
          try {
            // 4. Record the order atomically inside Supabase now that Razorpay succeeded
            const order = await placeOrder({
              email: formData.email,
              address: {
                name: formData.fullName,
                addressLine: formData.addressLine,
                city: formData.city,
                state: formData.state,
                pincode: formData.pincode,
                phone: formData.phone
              },
              paymentMethod: 'Online Payment (Razorpay)'
            });

            if (!order || order.error) {
              const urgentMsg = `${order?.error || 'Order save error'} Payment ID: ${paymentResponse.razorpay_payment_id}. Contact aazhi.in.contact@gmail.com immediately.`;
              setPaymentError(urgentMsg);
              showToast(urgentMsg);
              return;
            }

            // 5. Verify HMAC signature + exact amount against Razorpay API & mark paid
            const verifyResp = await fetch('/api/verify-razorpay-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ...paymentResponse,
                order_number: order.orderId
              })
            });
            const verifyData = await verifyResp.json().catch(() => ({}));
            if (verifyResp.ok && verifyData.verified) {
              showToast(`Payment verified! Order #${order.orderId} is confirmed.`);
              setConfirmedOrder({
                ...order,
                paymentStatus: 'paid',
                paymentId: verifyData.razorpay_payment_id || paymentResponse.razorpay_payment_id
              });
            } else {
              const msg = verifyData?.error || `Payment verification failed. Contact support with Order #${order.orderId} & Payment ID ${paymentResponse.razorpay_payment_id}.`;
              showToast(msg);
              setConfirmedOrder({
                ...order,
                paymentStatus: 'pending',
                paymentId: paymentResponse.razorpay_payment_id
              });
            }
          } catch {
            showToast(`Unable to verify payment right now. Save Payment ID: ${paymentResponse.razorpay_payment_id}.`);
          } finally {
            setIsPaymentActive(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsPaymentActive(false);
            showToast('Payment cancelled — your bag is still saved.');
          }
        }
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on('payment.failed', (failResp) => {
        setIsPaymentActive(false);
        const msg = failResp?.error?.description || 'Payment failed. Please try again.';
        setPaymentError(msg);
        showToast(msg);
      });
      setIsPaymentActive(true);
      razorpayInstance.open();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Order Success Screen
  if (confirmedOrder) {
    return (
      <div className="order-confirmation-page container-lux">
        <div className="confirmation-card-lux">
          <div className="success-icon-badge">
            <CheckCircle2 size={48} />
          </div>

          <span className="confirmation-kicker">AAZHI ORDER</span>
          <h1 className="confirmation-title">
            {confirmedOrder.paymentStatus === 'paid' ? 'Order Confirmed & Paid' : 'Order Received'}
          </h1>
          <p className="confirmation-subtitle">
            {confirmedOrder.paymentStatus === 'paid'
              ? `Thank you, ${confirmedOrder.address.name}. Your payment has been verified and your order is confirmed.`
              : `Thank you, ${confirmedOrder.address.name}. Your order has been recorded with payment status pending.`}
          </p>

          <div className="order-receipt-summary-box">
            <div className="receipt-meta-row">
              <div>
                <span className="receipt-label">Order Reference</span>
                <span className="receipt-val">#{confirmedOrder.orderId}</span>
              </div>
              <div>
                <span className="receipt-label">Payment Status</span>
                <span className="receipt-val">
                  {confirmedOrder.paymentStatus === 'paid'
                    ? `Paid${confirmedOrder.paymentId ? ` (${confirmedOrder.paymentId})` : ''}`
                    : 'Pending'}
                </span>
              </div>
              <div>
                <span className="receipt-label">Payment Method</span>
                <span className="receipt-val">{confirmedOrder.paymentMethod}</span>
              </div>
              <div>
                <span className="receipt-label">Dispatch Time</span>
                <span className="receipt-val">1–3 Business Days</span>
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
                <span>Shipping</span>
                <span>Calculated by location</span>
              </div>
              <div className="r-row grand-total">
                <span>Order Total (excl. location shipping)</span>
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

              {savedAddresses.length > 0 && (
                <div className="saved-addresses-picker">
                  <span className="saved-addr-label">Saved Addresses:</span>
                  <div className="saved-addr-chips">
                    {savedAddresses.map((addr, idx) => {
                      const active =
                        formData.addressLine === addr.addressLine &&
                        formData.pincode === addr.pincode;
                      return (
                        <button
                          key={addr.id || idx}
                          type="button"
                          className={`saved-addr-chip ${active ? 'active' : ''}`}
                          onClick={() => handleSelectSavedAddress(addr)}
                        >
                          <MapPin size={12} />
                          <span>{addr.label || 'Saved'} — {addr.city || addr.pincode}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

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
                  <label htmlFor="email">Account Email *</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    required
                    readOnly
                    value={user?.email || formData.email}
                    className="readonly-account-input"
                  />
                  <small className="admin-field-hint">Linked to your signed-in Aazhi account.</small>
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
                    <strong>Shipping Across India (Calculated by Location)</strong>
                    <p>Dispatched from Coimbatore (PIN 641654) within 1–3 days. No return or exchange; opening video mandatory for claims.</p>
                  </div>
                </div>
                <span className="ship-cost">By Location</span>
              </div>
              <p className="checkout-rzp-note">
                Choose UPI (GPay, PhonePe, Paytm), Debit/Credit Card, or Netbanking in the secure Razorpay window on the next step.
              </p>
            </div>
          </div>

          {/* Right Column: Order Review & Summary */}
          <div className="checkout-summary-column">
            <div className="checkout-summary-sticky-card">
              <h3>Order Summary ({cart.length} {cart.length === 1 ? 'Piece' : 'Pieces'})</h3>

              <div className="summary-items-scroll">
                {cart.map((item) => {
                  const maxStock = getProductStock(item.product);
                  const totalSkuInCart = getProductQtyInCart(item.product.id);
                  const atMaxStock = maxStock !== null && totalSkuInCart >= maxStock;
                  return (
                  <div key={item.cartItemId} className="summary-item-row">
                    <div className="summary-item-thumb">
                      <img src={item.product.primaryImage} alt={item.product.name} />
                      <span className="item-qty-tag">{item.quantity}</span>
                    </div>
                    <div className="summary-item-meta">
                      <h5>{item.product.name}</h5>
                      <span className="summary-item-metal">{item.variant?.metal || item.product.metal}</span>
                      <div className="checkout-qty-stepper" aria-label={`Quantity for ${item.product.name}`}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.cartItemId, -1)}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={12} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          disabled={atMaxStock}
                          onClick={() => updateQuantity(item.cartItemId, 1)}
                          aria-label="Increase quantity"
                          title={atMaxStock ? `Only ${maxStock} available in stock` : 'Increase quantity'}
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      {maxStock !== null && (
                        <span className={`stock-limit-note ${atMaxStock ? 'maxed' : ''}`}>
                          {atMaxStock ? `Max available (${maxStock} in stock)` : `${maxStock} available`}
                        </span>
                      )}
                    </div>
                    <span className="summary-item-price">
                      ₹{(item.product.price * item.quantity).toLocaleString('en-IN')}
                    </span>
                  </div>
                  );
                })}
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
                  <span>Calculated by location</span>
                </div>
                <div className="s-row final-total">
                  <span>Order Total</span>
                  <span>₹{orderTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {paymentError && (
                <div className="auth-feedback-banner error" role="alert" style={{ marginBottom: '12px' }}>
                  <AlertCircle size={16} />
                  <span>{paymentError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isPaymentActive}
                className="btn-complete-order"
              >
                {isSubmitting ? 'Starting Payment...' : `Pay ₹${orderTotal.toLocaleString('en-IN')} via Razorpay`}
              </button>

              <div className="checkout-guarantee-note">
                <ShieldCheck size={16} />
                <span>No return or exchange &bull; Opening video mandatory for claims</span>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
