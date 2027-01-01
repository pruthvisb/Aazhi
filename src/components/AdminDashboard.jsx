import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Package,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Megaphone,
  Shield,
  Lock,
  LogOut,
  Users,
  Tag,
  LayoutDashboard,
  Layers,
  Search,
  Download,
  Upload,
  Eye,
  X,
  AlertTriangle,
  CheckCircle2,
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Copy,
  Printer
} from 'lucide-react';

function escapeHtml(val) {
  return String(val || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatShippingAddressText(ord) {
  const addr = ord.address || {};
  const lines = [
    addr.name || ord.customer || '',
    addr.addressLine || '',
    [addr.city, addr.state].filter(Boolean).join(', ') + (addr.pincode ? ` - ${addr.pincode}` : ''),
    (addr.phone || ord.phone) ? `Phone: ${addr.phone || ord.phone}` : '',
    ord.email ? `Email: ${ord.email}` : ''
  ].filter((l) => l && l.trim() !== '');
  return lines.join('\n');
}
import { useStore } from '../context/StoreContext';

const ORDER_STATUSES = ['Placed', 'Processing', 'Out for Delivery', 'Delivered', 'Cancelled'];
const CATEGORIES = ['Necklaces', 'Pendants', 'Earrings', 'Rings', 'Bracelets', 'Bangles', 'Jewellery Sets', 'Accessories'];

const EMPTY_PRODUCT = {
  name: '',
  subtitle: '',
  category: 'Necklaces',
  subCategory: '',
  collection: 'New Arrivals',
  price: '',
  originalPrice: '',
  discountPercent: 0,
  stockQuantity: 1,
  metal: 'Anti-Tarnish Finish',
  stone: '',
  purity: '',
  weight: '',
  dimensions: '',
  badge: 'New Arrival',
  inStock: true,
  sku: '',
  primaryImage: '/assets/logo_emerald.jpg',
  secondaryImage: '/assets/logo_emerald.jpg',
  description: '',
  occasion: 'Everyday Elegance',
  style: ''
};

export default function AdminDashboard() {
  const {
    user,
    authLoading,
    isAdmin,
    configuredAdminEmail,
    signInWithEmail,
    logoutUser,
    products,
    orders,
    coupons,
    announcements,
    adminAddProduct,
    adminUpdateProduct,
    adminDeleteProduct,
    adminUpdateAnnouncements,
    adminAddCoupon,
    adminToggleCoupon,
    adminDeleteCoupon,
    updateOrderStatus,
    updateOrderTracking,
    uploadProductImage,
    navigate,
    showToast
  } = useStore();

  // Admin Login Form State
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  // Dashboard Navigation
  const [tab, setTab] = useState('overview'); // overview | products | inventory | orders | customers | coupons | content

  // Products State
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('All');
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);

  // Orders State
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [trackingDraft, setTrackingDraft] = useState('');

  // Coupons State
  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: 10,
    minOrder: 0,
    expiry: ''
  });

  // Announcements State
  const [announcementText, setAnnouncementText] = useState(announcements.join('\n'));

  // Derived Metrics
  const totalRevenue = useMemo(
    () => orders.filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [orders]
  );
  const inStockCount = products.filter((p) => p.inStock).length;
  const lowStockProducts = products.filter((p) => {
    const qty = typeof p.stockQuantity === 'number' ? p.stockQuantity : (p.inStock ? 10 : 0);
    return qty <= 3;
  });

  // Real Customers Aggregated from Orders
  const customersList = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const key = (o.email || o.address?.email || o.customer || o.address?.name || 'Guest').toLowerCase();
      const existing = map.get(key) || {
        name: o.customer || o.address?.name || 'Customer',
        email: o.email || '—',
        phone: o.phone || o.address?.phone || '—',
        city: o.address?.city || '—',
        orderCount: 0,
        totalSpent: 0,
        lastOrder: o.date || '—'
      };
      existing.orderCount += 1;
      if (o.status !== 'Cancelled') existing.totalSpent += Number(o.total) || 0;
      map.set(key, existing);
    });
    return Array.from(map.values());
  }, [orders]);

  // Filtered Lists
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productCategory !== 'All' && p.category !== productCategory) return false;
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase();
        return (
          (p.name || '').toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, productCategory, productSearch]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        return (
          (o.orderId || '').toLowerCase().includes(q) ||
          (o.customer || o.address?.name || '').toLowerCase().includes(q) ||
          (o.email || '').toLowerCase().includes(q) ||
          (o.phone || o.address?.phone || '').toLowerCase().includes(q) ||
          (o.address?.pincode || '').toLowerCase().includes(q) ||
          (o.address?.city || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const statusCounts = useMemo(() => {
    const counts = {};
    ORDER_STATUSES.forEach((s) => { counts[s] = 0; });
    orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return counts;
  }, [orders]);

  // =========================================================================
  // ADMIN AUTHENTICATION GATE (Supabase Email + Password + Authorized Email)
  // =========================================================================
  const handleAdminSignIn = async (e) => {
    e.preventDefault();
    setLoginError('');
    if (loginEmail.trim().toLowerCase() !== configuredAdminEmail) {
      setLoginError('This email is not authorized to access the Admin Portal.');
      return;
    }
    setLoginBusy(true);
    try {
      const res = await signInWithEmail(loginEmail, loginPassword);
      if (res.error) setLoginError(res.error);
    } finally {
      setLoginBusy(false);
    }
  };

  if (authLoading) {
    return (
      <div className="admin-gate-wrapper">
        <div className="admin-gate-card">
          <p>Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="admin-gate-wrapper">
        <div className="admin-gate-card">
          <div className="admin-gate-icon">
            <Shield size={28} />
          </div>
          <span className="admin-kicker">PROTECTED PORTAL</span>
          <h1>Admin Access Required</h1>

          {user && !isAdmin ? (
            <>
              <p className="admin-gate-desc">
                Signed in as <strong>{user.email}</strong>, which does not have administrator permissions.
              </p>
              <div className="admin-gate-actions">
                <button className="btn-lux-primary" onClick={logoutUser}>
                  <LogOut size={15} /> Sign Out &amp; Switch Account
                </button>
                <button className="btn-lux-secondary" onClick={() => navigate('home')}>
                  <ArrowLeft size={15} /> Back to Store
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="admin-gate-desc">
                Enter the authorized administrator email and password to manage Aazhi.
              </p>
              {loginError && (
                <div className="auth-feedback-banner error" role="alert">
                  <AlertTriangle size={15} />
                  <span>{loginError}</span>
                </div>
              )}
              <form className="auth-form" onSubmit={handleAdminSignIn}>
                <div className="form-group">
                  <label htmlFor="admin-email">Admin Email</label>
                  <input
                    id="admin-email"
                    type="email"
                    placeholder="Authorized admin email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="admin-password">Password</label>
                  <input
                    id="admin-password"
                    type="password"
                    placeholder="Enter password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-auth-submit" disabled={loginBusy}>
                  <Lock size={15} /> {loginBusy ? 'Verifying...' : 'Sign In to Admin'}
                </button>
              </form>
              <button className="admin-back-link" onClick={() => navigate('home')}>
                &larr; Return to Storefront
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // PRODUCT CRUD & IMAGE UPLOAD HANDLERS
  // =========================================================================
  const openAddProduct = () => {
    setEditingProductId(null);
    setProductForm({
      ...EMPTY_PRODUCT,
      sku: `AZH-${Date.now().toString().slice(-4)}`
    });
    setIsProductModalOpen(true);
  };

  const openEditProduct = (p) => {
    setEditingProductId(p.id);
    setProductForm({
      ...EMPTY_PRODUCT,
      ...p,
      price: p.price ?? '',
      originalPrice: p.originalPrice ?? '',
      stockQuantity: typeof p.stockQuantity === 'number' ? p.stockQuantity : (p.inStock ? 10 : 0)
    });
    setIsProductModalOpen(true);
  };

  const handleImageFileUpload = async (field, file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.');
      return;
    }

    showToast('Uploading image to Supabase Storage...');
    const { url, error } = await uploadProductImage(file);
    if (url) {
      setProductForm((prev) => ({ ...prev, [field]: url }));
      showToast('Image uploaded to Supabase Storage.');
      return;
    }

    console.warn('Supabase Storage upload failed:', error);
    const reader = new FileReader();
    reader.onload = () => {
      setProductForm((prev) => ({ ...prev, [field]: String(reader.result) }));
      showToast(`Preview loaded locally. Run schema.sql & admin_rls.sql to enable Storage (${error || 'bucket missing'}).`);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const numericPrice = Number(productForm.price);
    const numericOriginal = productForm.originalPrice ? Number(productForm.originalPrice) : null;
    const numericStock = Math.max(0, parseInt(productForm.stockQuantity, 10) || 0);

    if (!productForm.name.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      showToast('Enter a valid product name and selling price.');
      return;
    }

    const discountPercent = numericOriginal && numericOriginal > numericPrice
      ? Math.round(((numericOriginal - numericPrice) / numericOriginal) * 100)
      : 0;

    const payload = {
      ...productForm,
      price: numericPrice,
      originalPrice: numericOriginal,
      discountPercent,
      stockQuantity: numericStock,
      inStock: numericStock > 0,
      gallery: [productForm.primaryImage, productForm.secondaryImage].filter(Boolean)
    };

    if (editingProductId) {
      adminUpdateProduct(editingProductId, payload);
    } else {
      adminAddProduct(payload);
    }
    setIsProductModalOpen(false);
  };

  const handleAdjustStock = (p, nextQty) => {
    const qty = Math.max(0, nextQty);
    adminUpdateProduct(p.id, { stockQuantity: qty, inStock: qty > 0 });
  };

  // Copy / Print Shipping Label helpers
  const handleCopyAddress = (ord) => {
    const text = formatShippingAddressText(ord);
    if (!text) {
      showToast('No shipping address found on this order.');
      return;
    }
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast('Shipping address copied! Ready to paste.'))
        .catch(() => showToast('Could not copy automatically — select text to copy.'));
    } else {
      showToast('Clipboard unavailable — please select the address text.');
    }
  };

  const handlePrintLabel = (ord) => {
    const addr = ord.address || {};
    const name = escapeHtml(addr.name || ord.customer || 'Customer');
    const line = escapeHtml(addr.addressLine || '');
    const cityStatePin = escapeHtml(
      [addr.city, addr.state].filter(Boolean).join(', ') + (addr.pincode ? ` - ${addr.pincode}` : '')
    );
    const phone = escapeHtml(addr.phone || ord.phone || '');
    const itemsHtml = (ord.items || [])
      .map((item) => `<li>${escapeHtml(item.product?.name || 'Item')} &times; ${Number(item.quantity) || 1}</li>`)
      .join('');

    const win = window.open('', '_blank', 'width=520,height=640');
    if (!win) {
      showToast('Allow popups to print the shipping label.');
      return;
    }
    win.document.write(`<!doctype html><html><head><title>Label #${escapeHtml(ord.orderId)}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 24px; color: #111; }
        .label { border: 2px solid #052E23; padding: 20px; max-width: 420px; }
        .head { display: flex; justify-content: space-between; border-bottom: 1px solid #ccc; padding-bottom: 10px; margin-bottom: 14px; }
        .brand { font-weight: 700; letter-spacing: 0.2em; font-size: 18px; color: #052E23; }
        .section { margin-bottom: 14px; }
        .k { font-size: 11px; text-transform: uppercase; letter-spacing: 0.1em; color: #555; margin-bottom: 4px; }
        .addr { font-size: 15px; line-height: 1.5; }
        ul { margin: 4px 0 0; padding-left: 18px; font-size: 13px; }
      </style></head><body>
      <div class="label">
        <div class="head"><span class="brand">AAZHI</span><strong>#${escapeHtml(ord.orderId)}</strong></div>
        <div class="section">
          <div class="k">To (Deliver To)</div>
          <div class="addr"><strong>${name}</strong><br>${line}<br>${cityStatePin}<br>Phone: <strong>${phone}</strong></div>
        </div>
        <div class="section">
          <div class="k">From (Return Address)</div>
          <div class="addr"><strong>Aazhi (aazhi.in)</strong><br>Coimbatore, Tamil Nadu - 641654<br>Phone: +91 75609 19639</div>
        </div>
        <div class="section">
          <div class="k">Contents (${escapeHtml(ord.paymentStatus === 'paid' ? 'PREPAID' : 'PAYMENT PENDING')})</div>
          <ul>${itemsHtml}</ul>
        </div>
      </div>
      <script>window.onload = function(){ window.print(); };</script>
      </body></html>`);
    win.document.close();
  };

  // Export Orders CSV (includes complete delivery address & phone for India Post / courier)
  const handleExportOrdersCSV = () => {
    if (orders.length === 0) {
      showToast('No orders available to export.');
      return;
    }
    const qCsv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = [
      'Order ID', 'Date', 'Customer', 'Phone', 'Email',
      'Address Line', 'City', 'State', 'PIN Code',
      'Payment Status', 'Payment Method', 'Total (INR)', 'Order Status', 'Tracking'
    ];
    const rows = orders.map((o) => [
      qCsv(o.orderId),
      qCsv(o.date),
      qCsv(o.customer || o.address?.name || ''),
      qCsv(o.phone || o.address?.phone || ''),
      qCsv(o.email || ''),
      qCsv(o.address?.addressLine || ''),
      qCsv(o.address?.city || ''),
      qCsv(o.address?.state || ''),
      qCsv(o.address?.pincode || ''),
      qCsv(o.paymentStatus || 'pending'),
      qCsv(o.paymentMethod || ''),
      o.total,
      qCsv(o.status),
      qCsv(o.trackingNumber || '')
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aazhi-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Orders CSV downloaded.');
  };

  const handleCreateCoupon = (e) => {
    e.preventDefault();
    if (!couponForm.code.trim() || Number(couponForm.value) <= 0) {
      showToast('Provide a coupon code and valid discount value.');
      return;
    }
    adminAddCoupon({
      code: couponForm.code,
      type: couponForm.type,
      value: Number(couponForm.value),
      minOrder: Number(couponForm.minOrder) || 0,
      expiry: couponForm.expiry || ''
    });
    setCouponForm({ code: '', type: 'percent', value: 10, minOrder: 0, expiry: '' });
  };

  const handleSaveAnnouncements = (e) => {
    e.preventDefault();
    const list = announcementText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (list.length > 0) adminUpdateAnnouncements(list);
  };

  const NAV_ITEMS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package, badge: products.length },
    { id: 'inventory', label: 'Inventory', icon: Layers, badge: lowStockProducts.length || null },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: orders.length },
    { id: 'customers', label: 'Customers', icon: Users, badge: customersList.length },
    { id: 'coupons', label: 'Discounts', icon: Tag, badge: coupons.filter((c) => c.active).length || null },
    { id: 'content', label: 'Announcements', icon: Megaphone }
  ];

  return (
    <div className="admin-pro-wrapper">
      {/* Sidebar */}
      <aside className="admin-pro-sidebar">
        <div className="admin-sidebar-brand">
          <Shield size={18} />
          <div>
            <strong>AAZHI ADMIN</strong>
            <span>{user.email}</span>
          </div>
        </div>

        <nav className="admin-sidebar-nav" aria-label="Admin sections">
          {NAV_ITEMS.map(({ id, label, icon: Icon, badge }) => (
            <button
              key={id}
              className={`admin-side-btn ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={16} />
              <span>{label}</span>
              {badge !== null && badge !== undefined && (
                <em className="admin-side-badge">{badge}</em>
              )}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <button className="admin-side-btn" onClick={() => navigate('home')}>
            <ArrowLeft size={16} /> <span>View Storefront</span>
          </button>
          <button className="admin-side-btn danger" onClick={logoutUser}>
            <LogOut size={16} /> <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="admin-pro-main">
        <header className="admin-pro-topbar">
          <div>
            <span className="admin-kicker">PROTECTED ADMIN CONSOLE</span>
            <h1>{NAV_ITEMS.find((n) => n.id === tab)?.label}</h1>
          </div>
          <div className="admin-header-actions">
            <button className="btn-add-product" onClick={openAddProduct}>
              <Plus size={16} /> Add Product
            </button>
            {tab === 'orders' && (
              <button className="btn-exit-admin" onClick={handleExportOrdersCSV}>
                <Download size={15} /> Export CSV
              </button>
            )}
          </div>
        </header>

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <>
            <div className="admin-metrics-grid">
              <div className="metric-card-lux">
                <div className="metric-icon-box burgundy"><DollarSign size={22} /></div>
                <div className="metric-info">
                  <span className="metric-label">Total Revenue</span>
                  <h3 className="metric-value">₹{totalRevenue.toLocaleString('en-IN')}</h3>
                  <span className="metric-trend"><TrendingUp size={12} /> Excluding Cancelled</span>
                </div>
              </div>
              <div className="metric-card-lux">
                <div className="metric-icon-box gold"><ShoppingBag size={22} /></div>
                <div className="metric-info">
                  <span className="metric-label">Orders</span>
                  <h3 className="metric-value">{orders.length}</h3>
                  <span className="metric-trend">{statusCounts.Delivered || 0} Delivered</span>
                </div>
              </div>
              <div className="metric-card-lux">
                <div className="metric-icon-box rose"><Package size={22} /></div>
                <div className="metric-info">
                  <span className="metric-label">Products</span>
                  <h3 className="metric-value">{products.length}</h3>
                  <span className="metric-trend">{inStockCount} In Stock</span>
                </div>
              </div>
              <div className="metric-card-lux">
                <div className="metric-icon-box burgundy"><Users size={22} /></div>
                <div className="metric-info">
                  <span className="metric-label">Customers</span>
                  <h3 className="metric-value">{customersList.length}</h3>
                  <span className="metric-trend">From Live Orders</span>
                </div>
              </div>
            </div>

            <div className="admin-overview-panels">
              <div className="admin-panel-card">
                <h3>Order Status Breakdown</h3>
                {orders.length === 0 ? (
                  <p className="admin-muted">No orders yet. Live order metrics will populate here automatically.</p>
                ) : (
                  <div className="admin-bar-list">
                    {ORDER_STATUSES.map((st) => {
                      const pct = orders.length ? Math.round((statusCounts[st] / orders.length) * 100) : 0;
                      return (
                        <div key={st} className="admin-bar-row">
                          <span>{st} ({statusCounts[st]})</span>
                          <div className="admin-bar-track">
                            <div className="admin-bar-fill" style={{ width: `${pct}%` }} />
                          </div>
                          <em>{pct}%</em>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="admin-panel-card">
                <h3>Quick Actions</h3>
                <div className="admin-quick-actions">
                  <button onClick={openAddProduct}><Plus size={15} /> Add New Product</button>
                  <button onClick={() => setTab('inventory')}><Layers size={15} /> Update Stock</button>
                  <button onClick={() => setTab('coupons')}><Tag size={15} /> Create Discount Code</button>
                  <button onClick={() => setTab('content')}><Megaphone size={15} /> Edit Announcement Bar</button>
                </div>
              </div>
            </div>
          </>
        )}

        {/* PRODUCTS TAB */}
        {tab === 'products' && (
          <div className="admin-table-card">
            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search by name, SKU, or category..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                />
              </div>
              <select
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                className="admin-select"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="product-cell">
                      <img src={p.primaryImage} alt={p.name} className="admin-table-thumb" />
                      <div>
                        <strong>{p.name}</strong>
                        <span className="badge-micro">{p.collection}</span>
                      </div>
                    </td>
                    <td><code>{p.sku}</code></td>
                    <td>{p.category}</td>
                    <td><strong>₹{Number(p.price).toLocaleString('en-IN')}</strong></td>
                    <td>
                      <button
                        className={`stock-toggle-btn ${p.inStock ? 'instock' : 'outofstock'}`}
                        onClick={() => {
                          const nextInStock = !p.inStock;
                          const nextQty = nextInStock
                            ? (typeof p.stockQuantity === 'number' && p.stockQuantity > 0 ? p.stockQuantity : 1)
                            : 0;
                          adminUpdateProduct(p.id, { inStock: nextInStock, stockQuantity: nextQty });
                        }}
                      >
                        {p.inStock ? 'In Stock' : 'Out of Stock'}
                      </button>
                    </td>
                    <td className="actions-cell">
                      <button className="btn-action-edit" onClick={() => openEditProduct(p)} title="Edit product">
                        <Edit3 size={15} />
                      </button>
                      <button
                        className="btn-action-delete"
                        onClick={() => {
                          if (window.confirm(`Delete "${p.name}"?`)) adminDeleteProduct(p.id);
                        }}
                        title="Delete product"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* INVENTORY TAB */}
        {tab === 'inventory' && (
          <div className="admin-table-card">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const qty = typeof p.stockQuantity === 'number' ? p.stockQuantity : (p.inStock ? 10 : 0);
                  const state = qty === 0 ? 'out' : qty <= 3 ? 'low' : 'ok';
                  return (
                    <tr key={p.id}>
                      <td className="product-cell">
                        <img src={p.primaryImage} alt={p.name} className="admin-table-thumb" />
                        <strong>{p.name}</strong>
                      </td>
                      <td><code>{p.sku}</code></td>
                      <td>
                        <div className="admin-qty-stepper">
                          <button onClick={() => handleAdjustStock(p, qty - 1)}>-</button>
                          <input
                            type="number"
                            min={0}
                            value={qty}
                            onChange={(e) => handleAdjustStock(p, parseInt(e.target.value, 10) || 0)}
                          />
                          <button onClick={() => handleAdjustStock(p, qty + 1)}>+</button>
                        </div>
                      </td>
                      <td>
                        <span className={`inv-pill ${state}`}>
                          {state === 'out' && 'Out of Stock'}
                          {state === 'low' && 'Low Stock'}
                          {state === 'ok' && 'Healthy'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div className="admin-table-card">
            <div className="admin-toolbar">
              <div className="admin-search-box">
                <Search size={15} />
                <input
                  type="text"
                  placeholder="Search order ID, name, phone, city, or PIN..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
              </div>
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="admin-select"
              >
                <option value="All">All Statuses</option>
                {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {filteredOrders.length === 0 ? (
              <p className="admin-muted" style={{ padding: '24px' }}>
                No orders match the current filter.
              </p>
            ) : (
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Delivery Address</th>
                    <th>Total / Payment</th>
                    <th>Status</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((ord) => {
                    const addr = ord.address || {};
                    const phone = ord.phone || addr.phone || '';
                    const isPaid = ord.paymentStatus === 'paid';
                    return (
                    <tr key={ord.orderId}>
                      <td>
                        <code>{ord.orderId}</code>
                        <div className="admin-sub-text">{ord.date}</div>
                      </td>
                      <td>
                        <strong>{ord.customer || addr.name || 'Customer'}</strong>
                        {phone && <div className="admin-sub-text"><a href={`tel:${phone}`}>{phone}</a></div>}
                        <div className="admin-sub-text">{ord.email || ''}</div>
                      </td>
                      <td className="admin-address-cell">
                        {addr.addressLine || addr.city || addr.pincode ? (
                          <>
                            <div>{addr.addressLine}</div>
                            <div className="admin-sub-text">
                              {[addr.city, addr.state].filter(Boolean).join(', ')}
                              {addr.pincode ? ` - ${addr.pincode}` : ''}
                            </div>
                          </>
                        ) : (
                          <span className="admin-sub-text">No address saved</span>
                        )}
                      </td>
                      <td>
                        <strong>₹{Number(ord.total).toLocaleString('en-IN')}</strong>
                        <div>
                          <span className={`admin-pay-badge ${isPaid ? 'paid' : 'pending'}`}>
                            {isPaid ? 'Paid' : 'Pending'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <select
                          className="admin-select"
                          value={ord.status}
                          onChange={(e) => updateOrderStatus(ord.orderId, e.target.value)}
                        >
                          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td>
                        <button
                          className="btn-action-edit"
                          onClick={() => {
                            setSelectedOrder(ord);
                            setTrackingDraft(ord.trackingNumber || '');
                          }}
                          title="Inspect order & shipping address"
                        >
                          <Eye size={15} />
                        </button>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* CUSTOMERS TAB */}
        {tab === 'customers' && (
          <div className="admin-table-card">
            {customersList.length === 0 ? (
              <p className="admin-muted" style={{ padding: '24px' }}>
                Customer directory populates automatically once customers place orders.
              </p>
            ) : (
              <table className="admin-data-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>City</th>
                    <th>Orders</th>
                    <th>Total Spent</th>
                  </tr>
                </thead>
                <tbody>
                  {customersList.map((c) => (
                    <tr key={c.email + c.name}>
                      <td><strong>{c.name}</strong></td>
                      <td>{c.email}</td>
                      <td>{c.phone}</td>
                      <td>{c.city}</td>
                      <td>{c.orderCount}</td>
                      <td><strong>₹{c.totalSpent.toLocaleString('en-IN')}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* COUPONS TAB */}
        {tab === 'coupons' && (
          <div className="admin-two-col">
            <form className="admin-panel-card" onSubmit={handleCreateCoupon}>
              <h3>Create Discount Code</h3>
              <div className="form-field-group">
                <label>Coupon Code *</label>
                <input
                  type="text"
                  placeholder="e.g. WELCOME10"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  required
                />
              </div>
              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Type</label>
                  <select
                    value={couponForm.type}
                    onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })}
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>
                <div className="form-field-group">
                  <label>Value *</label>
                  <input
                    type="number"
                    min={1}
                    value={couponForm.value}
                    onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Minimum Order (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={couponForm.minOrder}
                    onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
                  />
                </div>
                <div className="form-field-group">
                  <label>Expiry Date</label>
                  <input
                    type="date"
                    value={couponForm.expiry}
                    onChange={(e) => setCouponForm({ ...couponForm, expiry: e.target.value })}
                  />
                </div>
              </div>
              <button type="submit" className="btn-lux-primary" style={{ marginTop: 12 }}>
                <Plus size={15} /> Create Coupon
              </button>
            </form>

            <div className="admin-panel-card">
              <h3>Active &amp; Saved Coupons ({coupons.length})</h3>
              {coupons.length === 0 ? (
                <p className="admin-muted">No coupons created yet. Add one to enable checkout discounts.</p>
              ) : (
                <div className="admin-coupon-list">
                  {coupons.map((c) => (
                    <div key={c.id} className="admin-coupon-row">
                      <div>
                        <strong>{c.code}</strong>
                        <p>
                          {c.type === 'percent' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                          {c.minOrder > 0 ? ` • Min ₹${c.minOrder}` : ''}
                          {c.expiry ? ` • Exp ${c.expiry}` : ''}
                        </p>
                      </div>
                      <div className="actions-cell">
                        <button
                          className={`stock-toggle-btn ${c.active ? 'instock' : 'outofstock'}`}
                          onClick={() => adminToggleCoupon(c.id)}
                        >
                          {c.active ? 'Active' : 'Paused'}
                        </button>
                        <button className="btn-action-delete" onClick={() => adminDeleteCoupon(c.id)}>
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* CONTENT / ANNOUNCEMENTS TAB */}
        {tab === 'content' && (
          <form className="admin-panel-card" onSubmit={handleSaveAnnouncements}>
            <h3>Announcement Bar Messages (One Per Line)</h3>
            <p className="admin-muted">These rotate in the top burgundy banner across the entire storefront.</p>
            <textarea
              className="admin-textarea"
              rows={5}
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
            />
            <button type="submit" className="btn-lux-primary" style={{ marginTop: 14 }}>
              <CheckCircle2 size={15} /> Save Announcements
            </button>
          </form>
        )}
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {isProductModalOpen && (
        <div className="admin-modal-overlay" onClick={() => setIsProductModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>{editingProductId ? 'Edit Product' : 'Add New Product'}</h3>
              <button onClick={() => setIsProductModalOpen(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveProduct} className="admin-modal-form">
              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Product Name *</label>
                  <input
                    required
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  />
                </div>
                <div className="form-field-group">
                  <label>SKU</label>
                  <input
                    value={productForm.sku}
                    onChange={(e) => setProductForm({ ...productForm, sku: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-field-group">
                <label>Subtitle</label>
                <input
                  value={productForm.subtitle}
                  onChange={(e) => setProductForm({ ...productForm, subtitle: e.target.value })}
                />
              </div>
              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Category</label>
                  <select
                    value={productForm.category}
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-field-group">
                  <label>Collection</label>
                  <input
                    value={productForm.collection}
                    onChange={(e) => setProductForm({ ...productForm, collection: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={productForm.price}
                    onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                  />
                </div>
                <div className="form-field-group">
                  <label>MRP / Original Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.originalPrice}
                    onChange={(e) => setProductForm({ ...productForm, originalPrice: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Stock Quantity (Max Orderable)</label>
                  <input
                    type="number"
                    min={0}
                    value={productForm.stockQuantity}
                    onChange={(e) => setProductForm({ ...productForm, stockQuantity: e.target.value })}
                  />
                  <small className="admin-field-hint">Customers can only order up to this quantity (0 = Out of Stock).</small>
                </div>
                <div className="form-field-group">
                  <label>Material / Finish</label>
                  <input
                    value={productForm.metal}
                    onChange={(e) => setProductForm({ ...productForm, metal: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Primary Image URL or Upload</label>
                  <input
                    value={productForm.primaryImage}
                    onChange={(e) => setProductForm({ ...productForm, primaryImage: e.target.value })}
                  />
                  <label className="admin-upload-btn">
                    <Upload size={13} /> Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleImageFileUpload('primaryImage', e.target.files?.[0])}
                    />
                  </label>
                </div>
                <div className="form-field-group">
                  <label>Hover / Secondary Image</label>
                  <input
                    value={productForm.secondaryImage}
                    onChange={(e) => setProductForm({ ...productForm, secondaryImage: e.target.value })}
                  />
                  <label className="admin-upload-btn">
                    <Upload size={13} /> Upload Image
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleImageFileUpload('secondaryImage', e.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>
              <div className="form-field-group">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={productForm.description}
                  onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                />
              </div>
              <div className="modal-actions-row">
                <button type="button" className="btn-cancel" onClick={() => setIsProductModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-lux-primary">
                  {editingProductId ? 'Save Changes' : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ORDER DETAIL MODAL */}
      {selectedOrder && (
        <div className="admin-modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>Order #{selectedOrder.orderId}</h3>
              <button onClick={() => setSelectedOrder(null)}><X size={20} /></button>
            </div>
            <p className="admin-muted">
              {selectedOrder.date} &bull; {selectedOrder.paymentMethod} &bull; Total ₹{Number(selectedOrder.total).toLocaleString('en-IN')}{' '}
              <span className={`admin-pay-badge ${selectedOrder.paymentStatus === 'paid' ? 'paid' : 'pending'}`}>
                {selectedOrder.paymentStatus === 'paid' ? 'Paid' : 'Pending'}
              </span>
            </p>
            {selectedOrder.paymentId && (
              <p className="admin-sub-text" style={{ marginTop: 4 }}>
                Payment ID: <code>{selectedOrder.paymentId}</code>
              </p>
            )}

            {/* Complete Customer Delivery Address Box */}
            <div className="admin-shipping-box">
              <div className="admin-shipping-head">
                <strong><MapPin size={14} /> Delivery Address</strong>
                <div className="admin-shipping-actions">
                  <button type="button" onClick={() => handleCopyAddress(selectedOrder)}>
                    <Copy size={13} /> Copy
                  </button>
                  <button type="button" onClick={() => handlePrintLabel(selectedOrder)}>
                    <Printer size={13} /> Print Label
                  </button>
                </div>
              </div>
              <div className="admin-shipping-body">
                <p><strong>{selectedOrder.address?.name || selectedOrder.customer || 'Customer'}</strong></p>
                {selectedOrder.address?.addressLine && <p>{selectedOrder.address.addressLine}</p>}
                {(selectedOrder.address?.city || selectedOrder.address?.state || selectedOrder.address?.pincode) && (
                  <p>
                    {[selectedOrder.address?.city, selectedOrder.address?.state].filter(Boolean).join(', ')}
                    {selectedOrder.address?.pincode ? ` — PIN: ${selectedOrder.address.pincode}` : ''}
                  </p>
                )}
                {(selectedOrder.phone || selectedOrder.address?.phone) && (
                  <p className="admin-contact-line">
                    <Phone size={13} />{' '}
                    <a href={`tel:${selectedOrder.phone || selectedOrder.address?.phone}`}>
                      {selectedOrder.phone || selectedOrder.address?.phone}
                    </a>
                  </p>
                )}
                {selectedOrder.email && (
                  <p className="admin-contact-line">
                    <Mail size={13} />{' '}
                    <a href={`mailto:${selectedOrder.email}`}>{selectedOrder.email}</a>
                  </p>
                )}
              </div>
            </div>

            <div className="form-field-group" style={{ marginTop: 12 }}>
              <label>Tracking / India Post Speed Post ID</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  value={trackingDraft}
                  onChange={(e) => setTrackingDraft(e.target.value)}
                />
                <button
                  type="button"
                  className="btn-lux-primary"
                  onClick={() => {
                    updateOrderTracking(selectedOrder.orderId, trackingDraft);
                    setSelectedOrder({ ...selectedOrder, trackingNumber: trackingDraft });
                  }}
                >
                  Save
                </button>
              </div>
            </div>
            <div className="admin-order-items-box">
              {(selectedOrder.items || []).map((item, idx) => (
                <div key={idx} className="admin-order-item-line">
                  <span>{item.product?.name} &times; {item.quantity}</span>
                  <strong>₹{((item.price || item.product?.price || 0) * item.quantity).toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
