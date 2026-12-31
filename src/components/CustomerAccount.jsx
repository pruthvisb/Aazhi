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
  Plus,
  Settings,
  Lock,
  Mail,
  CreditCard,
  Edit3
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function CustomerAccount() {
  const { 
    user, 
    authLoading,
    orders, 
    ordersLoading,
    wishlist, 
    products, 
    toggleWishlist, 
    addToCart, 
    navigate, 
    signInWithEmail,
    signUpWithEmail,
    resetPassword,
    updateUserProfile,
    updateUserEmail,
    updateUserPassword,
    saveUserAddresses,
    savePaymentPreferences,
    logoutUser,
    showToast 
  } = useStore();

  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'wishlist' | 'addresses' | 'settings'
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginName, setLoginName] = useState('');
  const [loginPhone, setLoginPhone] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Account Settings & Edit ID state
  const [profileName, setProfileName] = useState(user?.name || '');
  const [profileHandle, setProfileHandle] = useState(user?.handle || '');
  const [profilePhone, setProfilePhone] = useState(user?.phone || '');
  const [newEmail, setNewEmail] = useState(user?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [prefPayMethod, setPrefPayMethod] = useState(user?.paymentPreferences?.defaultMethod || 'upi');
  const [prefUpiId, setPrefUpiId] = useState(user?.paymentPreferences?.upiId || '');
  const [settingsMsg, setSettingsMsg] = useState({ type: '', text: '' });
  const [settingsBusy, setSettingsBusy] = useState(false);

  // Add Address Form state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    name: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
    phone: ''
  });

  React.useEffect(() => {
    if (user) {
      setProfileName(user.name || '');
      setProfileHandle(user.handle || '');
      setProfilePhone(user.phone || '');
      setNewEmail(user.email || '');
      setPrefPayMethod(user.paymentPreferences?.defaultMethod || 'upi');
      setPrefUpiId(user.paymentPreferences?.upiId || '');
    }
  }, [user?.id, user?.name, user?.handle, user?.phone, user?.email, user?.paymentPreferences?.defaultMethod, user?.paymentPreferences?.upiId]);

  const handleSavePaymentPreferences = async (e) => {
    e.preventDefault();
    setSettingsMsg({ type: '', text: '' });
    setSettingsBusy(true);
    try {
      const res = await savePaymentPreferences({
        defaultMethod: prefPayMethod,
        upiId: prefPayMethod === 'upi' ? prefUpiId.trim() : ''
      });
      if (res.error) setSettingsMsg({ type: 'error', text: res.error });
      else setSettingsMsg({ type: 'success', text: 'Preferred payment method saved.' });
    } finally {
      setSettingsBusy(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSettingsMsg({ type: '', text: '' });
    setSettingsBusy(true);
    try {
      const res = await updateUserProfile({
        name: profileName,
        phone: profilePhone,
        handle: profileHandle
      });
      if (res.error) setSettingsMsg({ type: 'error', text: res.error });
      else setSettingsMsg({ type: 'success', text: 'Profile and Member ID updated.' });
    } finally {
      setSettingsBusy(false);
    }
  };

  const handleChangeEmail = async (e) => {
    e.preventDefault();
    setSettingsMsg({ type: '', text: '' });
    setSettingsBusy(true);
    try {
      const res = await updateUserEmail(newEmail);
      if (res.error) setSettingsMsg({ type: 'error', text: res.error });
      else setSettingsMsg({ type: 'success', text: 'Verification link sent to your email to confirm the ID change.' });
    } finally {
      setSettingsBusy(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setSettingsMsg({ type: '', text: '' });
    if (newPassword !== confirmPassword) {
      setSettingsMsg({ type: 'error', text: 'Passwords do not match.' });
      return;
    }
    setSettingsBusy(true);
    try {
      const res = await updateUserPassword(newPassword);
      if (res.error) {
        setSettingsMsg({ type: 'error', text: res.error });
      } else {
        setSettingsMsg({ type: 'success', text: 'Password updated successfully.' });
        setNewPassword('');
        setConfirmPassword('');
      }
    } finally {
      setSettingsBusy(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    const next = [
      ...(user?.addresses || []),
      {
        ...addrForm,
        id: `addr-${Date.now()}`,
        isDefault: (user?.addresses || []).length === 0
      }
    ];
    const res = await saveUserAddresses(next);
    if (!res.error) {
      setShowAddAddress(false);
      setAddrForm({ label: 'Home', name: '', addressLine: '', city: '', state: '', pincode: '', phone: '' });
    }
  };

  const handleDeleteAddress = async (addrId) => {
    const next = (user?.addresses || []).filter((a) => a.id !== addrId);
    await saveUserAddresses(next);
  };

  const handleCopyUserId = () => {
    if (navigator.clipboard && user?.id) {
      navigator.clipboard.writeText(user.id).catch(() => {});
      showToast('Account UUID copied to clipboard.');
    }
  };

  // Wishlist products
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id));

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setSubmitting(true);

    try {
      if (authMode === 'login') {
        const res = await signInWithEmail(loginEmail, loginPassword);
        if (res.error) setAuthError(res.error);
      } else if (authMode === 'signup') {
        if (loginPassword.length < 6) {
          setAuthError('Password must be at least 6 characters.');
        } else {
          const res = await signUpWithEmail({
            name: loginName,
            email: loginEmail,
            password: loginPassword,
            phone: loginPhone
          });
          if (res.error) {
            setAuthError(res.error);
          } else if (res.needsConfirmation) {
            setAuthNotice('Account created! Please check your email to verify before signing in.');
          }
        }
      } else if (authMode === 'forgot') {
        const res = await resetPassword(loginEmail);
        if (res.error) setAuthError(res.error);
        else setAuthNotice('Password reset link sent. Please check your inbox.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="account-auth-container container-lux">
        <div className="auth-card-lux">
          <p>Checking your session...</p>
        </div>
      </div>
    );
  }

  // If user is not logged in, show real Supabase auth card
  if (!user) {
    return (
      <div className="account-auth-container container-lux">
        <div className="auth-card-lux">
          <div className="auth-header-block">
            <span className="auth-kicker">AAZHI ACCOUNT</span>
            <h2>
              {authMode === 'login' && 'Sign In to Your Account'}
              {authMode === 'signup' && 'Create Your Account'}
              {authMode === 'forgot' && 'Reset Your Password'}
            </h2>
            <p>Access your wishlist, order history, and delivery tracking.</p>
          </div>

          {authError && (
            <div className="auth-feedback-banner error" role="alert">
              <span>{authError}</span>
            </div>
          )}

          {authNotice && (
            <div className="auth-feedback-banner success" role="status">
              <span>{authNotice}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleAuthSubmit}>
            {authMode === 'signup' && (
              <>
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Phone / WhatsApp (Optional)</label>
                  <input
                    type="tel"
                    placeholder="+91 XXXXX XXXXX"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                required
              />
            </div>

            {authMode !== 'forgot' && (
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter password"
                  minLength={6}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  required
                />
              </div>
            )}

            {authMode === 'login' && (
              <button
                type="button"
                className="auth-forgot-link"
                onClick={() => { setAuthMode('forgot'); setAuthError(''); setAuthNotice(''); }}
              >
                Forgot password?
              </button>
            )}

            <button type="submit" className="btn-auth-submit" disabled={submitting}>
              {submitting ? 'Please wait...' : (
                authMode === 'login' ? 'Sign In →' : authMode === 'signup' ? 'Create Account →' : 'Send Reset Link →'
              )}
            </button>
          </form>

          <div className="auth-toggle-footer">
            {authMode === 'login' ? (
              <p>
                New to Aazhi?{' '}
                <button type="button" onClick={() => { setAuthMode('signup'); setAuthError(''); setAuthNotice(''); }}>
                  Create an Account
                </button>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <button type="button" onClick={() => { setAuthMode('login'); setAuthError(''); setAuthNotice(''); }}>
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
          <button
            className={`account-tab-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => { setActiveTab('settings'); setSettingsMsg({ type: '', text: '' }); }}
          >
            <Settings size={16} /> Account Settings
          </button>
        </div>

        {/* Tab 1: Orders History */}
        {activeTab === 'orders' && (
          <div className="account-tab-content">
            {ordersLoading ? (
              <div className="empty-account-tab">
                <Package size={48} className="empty-tab-icon" />
                <h3>Loading your orders...</h3>
              </div>
            ) : orders.length > 0 ? (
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
                <p>When you place an order with Aazhi, tracking details and receipts will appear here.</p>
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
            <div style={{ marginBottom: 18 }}>
              <button
                className="btn-lux-primary"
                onClick={() => setShowAddAddress((prev) => !prev)}
              >
                <Plus size={15} /> {showAddAddress ? 'Cancel' : 'Add New Address'}
              </button>
            </div>

            {showAddAddress && (
              <form className="admin-panel-card" style={{ marginBottom: 20 }} onSubmit={handleAddAddress}>
                <h3>Add Delivery Address</h3>
                <div className="form-row-2">
                  <div className="form-field-group">
                    <label>Label (Home / Work)</label>
                    <input
                      value={addrForm.label}
                      onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-field-group">
                    <label>Recipient Name</label>
                    <input
                      value={addrForm.name}
                      onChange={(e) => setAddrForm({ ...addrForm, name: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-field-group">
                  <label>Street / Apartment Address</label>
                  <input
                    value={addrForm.addressLine}
                    onChange={(e) => setAddrForm({ ...addrForm, addressLine: e.target.value })}
                    required
                  />
                </div>
                <div className="form-row-2">
                  <div className="form-field-group">
                    <label>City</label>
                    <input
                      value={addrForm.city}
                      onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-field-group">
                    <label>State</label>
                    <input
                      value={addrForm.state}
                      onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="form-row-2">
                  <div className="form-field-group">
                    <label>PIN Code</label>
                    <input
                      maxLength={6}
                      value={addrForm.pincode}
                      onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value.replace(/\D/g, '') })}
                      required
                    />
                  </div>
                  <div className="form-field-group">
                    <label>Phone</label>
                    <input
                      value={addrForm.phone}
                      onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button type="submit" className="btn-lux-primary" style={{ marginTop: 10 }}>
                  Save Address
                </button>
              </form>
            )}

            {user.addresses?.length > 0 ? (
              <div className="addresses-cards-grid">
                {user.addresses.map((addr) => (
                  <div key={addr.id} className="address-card-lux">
                    <div className="addr-header-row">
                      <span className="addr-type-pill">{addr.label}</span>
                      {addr.isDefault && <span className="default-pill">Default</span>}
                      <button
                        className="btn-action-delete"
                        onClick={() => handleDeleteAddress(addr.id)}
                        title="Remove address"
                        style={{ marginLeft: 'auto' }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <h4 className="addr-name">{addr.name}</h4>
                    <p className="addr-text">{addr.addressLine}</p>
                    <p className="addr-city-state">{addr.city}, {addr.state} - {addr.pincode}</p>
                    <p className="addr-phone">Phone: {addr.phone}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-account-tab">
                <MapPin size={48} className="empty-tab-icon" />
                <h3>No Saved Addresses Yet</h3>
                <p>Add a delivery address for faster checkout.</p>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Account Settings & Edit ID */}
        {activeTab === 'settings' && (
          <div className="account-tab-content">
            {settingsMsg.text && (
              <div className={`auth-feedback-banner ${settingsMsg.type}`} role="status">
                <span>{settingsMsg.text}</span>
              </div>
            )}

            <div className="account-settings-grid">
              {/* Card 1: Edit Profile & Custom Member ID */}
              <form className="admin-panel-card" onSubmit={handleSaveProfile}>
                <h3><Edit3 size={16} /> Edit Profile &amp; Member ID</h3>
                <div className="form-field-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field-group">
                  <label>Aazhi Member ID / Username</label>
                  <input
                    type="text"
                    placeholder="e.g. aazhi.member"
                    value={profileHandle}
                    onChange={(e) => setProfileHandle(e.target.value)}
                  />
                </div>
                <div className="form-field-group">
                  <label>Phone / WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="+91 XXXXX XXXXX"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-lux-primary" disabled={settingsBusy} style={{ marginTop: 10 }}>
                  {settingsBusy ? 'Saving...' : 'Save Profile'}
                </button>
              </form>

              {/* Card 2: Change Login Email (Account ID) */}
              <form className="admin-panel-card" onSubmit={handleChangeEmail}>
                <h3><Mail size={16} /> Change Login Email (Account ID)</h3>
                <p className="admin-muted" style={{ marginBottom: 12 }}>
                  Current ID: <strong>{user.email}</strong>
                </p>
                <div className="form-field-group">
                  <label>New Email Address</label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-lux-primary" disabled={settingsBusy} style={{ marginTop: 10 }}>
                  Update Email ID
                </button>
              </form>

              {/* Card 3: Change Password */}
              <form className="admin-panel-card" onSubmit={handleChangePassword}>
                <h3><Lock size={16} /> Change Password</h3>
                <div className="form-field-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                </div>
                <div className="form-field-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    minLength={6}
                    placeholder="Re-enter password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-lux-primary" disabled={settingsBusy} style={{ marginTop: 10 }}>
                  Update Password
                </button>
              </form>

              {/* Card 4: Delivery Addresses */}
              <div className="admin-panel-card">
                <h3><MapPin size={16} /> Delivery Addresses</h3>
                {(user.addresses || []).length === 0 ? (
                  <p className="admin-muted" style={{ marginBottom: 14 }}>
                    No delivery addresses saved yet.
                  </p>
                ) : (
                  <div className="admin-coupon-list" style={{ marginBottom: 14 }}>
                    {user.addresses.map((addr) => (
                      <div key={addr.id} className="admin-coupon-row">
                        <div>
                          <strong>{addr.label} — {addr.name}</strong>
                          <p>{addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}</p>
                        </div>
                        <button
                          type="button"
                          className="btn-action-delete"
                          onClick={() => handleDeleteAddress(addr.id)}
                          title="Delete address"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <button
                  type="button"
                  className="btn-lux-secondary"
                  onClick={() => { setActiveTab('addresses'); setShowAddAddress(true); }}
                >
                  <Plus size={14} /> Add / Manage Addresses
                </button>
              </div>

              {/* Card 5: Payment Methods */}
              <form className="admin-panel-card" onSubmit={handleSavePaymentPreferences}>
                <h3><CreditCard size={16} /> Payment Methods</h3>
                <p className="admin-muted" style={{ marginBottom: 12 }}>
                  Save your preferred checkout method (card numbers are never stored).
                </p>
                <div className="form-field-group">
                  <label>Preferred Method</label>
                  <select
                    value={prefPayMethod}
                    onChange={(e) => setPrefPayMethod(e.target.value)}
                  >
                    <option value="upi">UPI (Google Pay / PhonePe / Paytm)</option>
                    <option value="card">Credit / Debit Card (at checkout)</option>
                  </select>
                </div>
                {prefPayMethod === 'upi' && (
                  <div className="form-field-group">
                    <label>Preferred UPI ID (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. yourname@okaxis"
                      value={prefUpiId}
                      onChange={(e) => setPrefUpiId(e.target.value)}
                    />
                  </div>
                )}
                <button type="submit" className="btn-lux-primary" disabled={settingsBusy} style={{ marginTop: 10 }}>
                  {settingsBusy ? 'Saving...' : 'Save Payment Method'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
