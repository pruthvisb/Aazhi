import React, { useState } from 'react';
import { 
  User, 
  Package, 
  Heart, 
  MapPin, 
  LogOut, 
  CheckCircle2, 
  Clock, 
  Truck, 
  ShoppingBag,
  Trash2,
  Plus
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function CustomerAccount() {
  const { 
    user, 
    orders, 
    wishlist, 
    products, 
    toggleWishlist, 
    addToCart, 
    navigate, 
    logoutUser,
    loginUser,
    showToast 
  } = useStore();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'wishlist' | 'addresses' | 'profile'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [loginEmail, setLoginEmail] = useState('');
  const [loginName, setLoginName] = useState('');

  // Wishlist products
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const handleDemoLogin = (e) => {
    e.preventDefault();
    loginUser({
      id: `usr-${Date.now()}`,
      name: loginName || 'Priya Sundaram',
      email: loginEmail || 'priya.sundaram@example.com',
      phone: '+91 98401 23456',
      addresses: [
        {
          id: 'addr-1',
          isDefault: true,
          label: 'Residence',
          name: loginName || 'Priya Sundaram',
          addressLine: 'A-402, Ocean Vista Residences, ECR Road',
          city: 'Chennai',
          state: 'Tamil Nadu',
          pincode: '600041',
          phone: '+91 98401 23456'
        }
      ]
    });
  };

  // If user is not logged in, show elegant login card
  if (!user) {
    return (
      <div className="account-auth-container container-lux">
        <div className="auth-card-lux">
          <div className="auth-header-block">
            <span className="auth-kicker">MAISON AAZHI CONCIERGE</span>
            <h2>{authMode === 'login' ? 'Sign In to Your Account' : 'Create Your Atelier Profile'}</h2>
            <p>Access your bespoke wishlist, order tracking, and complimentary cleaning services.</p>
          </div>

          <form className="auth-form" onSubmit={handleDemoLogin}>
            {authMode === 'signup' && (
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="e.g. Priya Sundaram"
                  value={loginName}
                  onChange={(e) => setLoginName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="e.g. priya@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;"
                defaultValue="password123"
                required
              />
            </div>

            <button type="submit" className="btn-auth-submit">
              {authMode === 'login' ? 'Sign In &rarr;' : 'Register Profile &rarr;'}
            </button>
          </form>

          <div className="auth-toggle-footer">
            {authMode === 'login' ? (
              <p>
                New to Maison Aazhi?{' '}
                <button type="button" onClick={() => setAuthMode('signup')}>
                  Create an Account
                </button>
              </p>
            ) : (
              <p>
                Already have a profile?{' '}
                <button type="button" onClick={() => setAuthMode('login')}>
                  Sign In
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-account-page-wrapper">
      <div className="container-lux">
        {/* Account Header Hero */}
        <div className="account-profile-header">
          <div className="profile-user-badge">
            <div className="avatar-letter">{user.name.charAt(0)}</div>
            <div className="user-text-meta">
              <span className="user-privilege-tier">PREMIER PRIVILEGE CONNOISSEUR</span>
              <h1>{user.name}</h1>
              <p>{user.email} &bull; {user.phone}</p>
            </div>
          </div>

          <button className="logout-action-btn" onClick={logoutUser}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="account-tabs-bar">
          <button
            className={`account-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <Package size={16} /> Order History ({orders.length})
          </button>
          <button
            className={`account-tab-btn ${activeTab === 'wishlist' ? 'active' : ''}`}
            onClick={() => setActiveTab('wishlist')}
          >
            <Heart size={16} /> Saved Wishlist ({wishlist.length})
          </button>
          <button
            className={`account-tab-btn ${activeTab === 'addresses' ? 'active' : ''}`}
            onClick={() => setActiveTab('addresses')}
          >
            <MapPin size={16} /> Delivery Addresses ({user.addresses?.length || 0})
          </button>
        </div>

        {/* Tab 1: Orders History */}
        {activeTab === 'orders' && (
          <div className="account-tab-content">
            {orders.length > 0 ? (
              <div className="orders-timeline-stack">
                {orders.map((ord) => (
                  <div key={ord.orderId} className="order-history-card">
                    <div className="order-card-header">
                      <div className="order-main-meta">
                        <span className="ord-id">Order #{ord.orderId}</span>
                        <span className="ord-date">Placed on {ord.date}</span>
                      </div>
                      <div className="order-status-badge">
                        <span className="status-live-pulse" />
                        <span>Status: <strong>{ord.status}</strong></span>
                      </div>
                    </div>

                    {/* Timeline Progression */}
                    <div className="order-progress-stepper">
                      <div className={`step-node ${ord.status ? 'active' : ''}`}>
                        <CheckCircle2 size={16} />
                        <span>Placed</span>
                      </div>
                      <div className="step-connector active" />
                      <div className={`step-node ${ord.status === 'In Atelier' || ord.status === 'Shipped' || ord.status === 'Delivered' ? 'active' : ''}`}>
                        <Clock size={16} />
                        <span>In Atelier</span>
                      </div>
                      <div className={`step-connector ${ord.status === 'Shipped' || ord.status === 'Delivered' ? 'active' : ''}`} />
                      <div className={`step-node ${ord.status === 'Shipped' || ord.status === 'Delivered' ? 'active' : ''}`}>
                        <Truck size={16} />
                        <span>Dispatched</span>
                      </div>
                      <div className={`step-connector ${ord.status === 'Delivered' ? 'active' : ''}`} />
                      <div className={`step-node ${ord.status === 'Delivered' ? 'active' : ''}`}>
                        <CheckCircle2 size={16} />
                        <span>Delivered</span>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="order-items-grid">
                      {ord.items.map((item, idx) => (
                        <div key={idx} className="order-item-snippet">
                          <img src={item.product.primaryImage} alt={item.product.name} />
                          <div>
                            <h5>{item.product.name}</h5>
                            <p>Qty: {item.quantity} &bull; {item.variant?.metal || item.product.metal}</p>
                            <span className="snippet-price">₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="order-card-footer">
                      <span className="tracking-code">Airway Bill: {ord.trackingNumber}</span>
                      <span className="order-total-paid">Total Paid: ₹{ord.total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-account-tab">
                <Package size={48} className="empty-tab-icon" />
                <h3>No Orders Placed Yet</h3>
                <p>When you acquire jewellery from Maison Aazhi, tracking details and invoices will appear here.</p>
                <button className="btn-lux-primary" onClick={() => navigate('catalog')}>
                  Explore Collections
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Wishlist */}
        {activeTab === 'wishlist' && (
          <div className="account-tab-content">
            {wishlistProducts.length > 0 ? (
              <div className="wishlist-cards-grid">
                {wishlistProducts.map((p) => (
                  <div key={p.id} className="wishlist-item-card">
                    <div className="wishlist-thumb" onClick={() => navigate('product-detail', p.id)}>
                      <img src={p.primaryImage} alt={p.name} />
                    </div>
                    <div className="wishlist-info">
                      <span className="wishlist-cat">{p.category}</span>
                      <h4 onClick={() => navigate('product-detail', p.id)}>{p.name}</h4>
                      <span className="wishlist-price">₹{p.price.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="wishlist-actions">
                      <button
                        className="btn-move-to-bag"
                        onClick={() => addToCart(p, 1, { metal: p.metal })}
                      >
                        <ShoppingBag size={14} /> Add to Bag
                      </button>
                      <button
                        className="btn-remove-wishlist"
                        onClick={() => toggleWishlist(p.id)}
                        title="Remove from wishlist"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-account-tab">
                <Heart size={48} className="empty-tab-icon" />
                <h3>Your Wishlist is Empty</h3>
                <p>Click the heart icon on any piece across our boutique to save it for later.</p>
                <button className="btn-lux-primary" onClick={() => navigate('catalog')}>
                  Explore Collections
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Saved Addresses */}
        {activeTab === 'addresses' && (
          <div className="account-tab-content">
            <div className="addresses-cards-grid">
              {user.addresses?.map((addr) => (
                <div key={addr.id} className="address-card-lux">
                  <div className="addr-header-row">
                    <span className="addr-type-pill">{addr.label}</span>
                    {addr.isDefault && <span className="default-pill">Default Delivery Address</span>}
                  </div>
                  <h4 className="addr-name">{addr.name}</h4>
                  <p className="addr-text">{addr.addressLine}</p>
                  <p className="addr-city-state">{addr.city}, {addr.state} - {addr.pincode}</p>
                  <p className="addr-phone">Phone: {addr.phone}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
