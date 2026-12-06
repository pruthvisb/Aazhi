import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Package, 
  DollarSign, 
  ShoppingBag, 
  TrendingUp, 
  Check, 
  X,
  AlertCircle,
  Megaphone
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AdminDashboard() {
  const { 
    products, 
    orders, 
    announcements, 
    adminAddProduct, 
    adminUpdateProduct, 
    adminDeleteProduct, 
    adminUpdateAnnouncements, 
    updateOrderStatus, 
    navigate, 
    showToast 
  } = useStore();

  const [adminTab, setAdminTab] = useState('inventory'); // 'inventory' | 'orders' | 'announcements'
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);

  // Form for New Product
  const [newProduct, setNewProduct] = useState({
    name: '',
    subtitle: '',
    category: 'Necklaces',
    subCategory: 'Pendants',
    collection: 'Royal Lotus Collection',
    price: 2990,
    originalPrice: 3500,
    discountPercent: 15,
    metal: '18K Rose Gold',
    stone: 'Burgundy Tourmaline & Moissanite',
    purity: '18K (750 Hallmarked)',
    weight: '3.80 g',
    dimensions: '18-inch adjustable chain',
    badge: 'New',
    inStock: true,
    sku: `AAZ-NW-${Date.now().toString().slice(-4)}`,
    primaryImage: '/assets/logo.jpg',
    secondaryImage: '/assets/logo_transparent.png',
    description: 'Handcrafted in 18K anti-tarnish precious gold with hand-set gemstones.',
    occasion: 'Everyday & Festive',
    style: 'Modern Luxury'
  });

  // Announcement edit state
  const [announcementText, setAnnouncementText] = useState(announcements.join('\n'));

  // Metrics
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const totalOrdersCount = orders.length;
  const inStockCount = products.filter((p) => p.inStock).length;

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) {
      showToast('Please specify product name and price.');
      return;
    }
    adminAddProduct(newProduct);
    setIsAddProductModalOpen(false);
    setNewProduct({
      name: '',
      subtitle: '',
      category: 'Necklaces',
      subCategory: 'Pendants',
      collection: 'Royal Lotus Collection',
      price: 2990,
      originalPrice: 3500,
      discountPercent: 15,
      metal: '18K Rose Gold',
      stone: 'Burgundy Tourmaline & Moissanite',
      purity: '18K (750 Hallmarked)',
      weight: '3.80 g',
      dimensions: '18-inch adjustable chain',
      badge: 'New',
      inStock: true,
      sku: `AAZ-NW-${Date.now().toString().slice(-4)}`,
      primaryImage: '/assets/logo.jpg',
      secondaryImage: '/assets/logo_transparent.png',
      description: 'Handcrafted in 18K anti-tarnish precious gold with hand-set gemstones.',
      occasion: 'Everyday & Festive',
      style: 'Modern Luxury'
    });
  };

  const handleSaveAnnouncements = (e) => {
    e.preventDefault();
    const list = announcementText.split('\n').map((l) => l.trim()).filter(Boolean);
    if (list.length > 0) {
      adminUpdateAnnouncements(list);
    }
  };

  return (
    <div className="admin-dashboard-page-wrapper">
      <div className="container-lux">
        {/* Admin Header */}
        <div className="admin-header-row">
          <div>
            <span className="admin-kicker">MAISON ATELIER PORTAL</span>
            <h1>Administration Dashboard</h1>
            <p>Manage product catalog, inventory stock, incoming client orders, and announcement banners.</p>
          </div>

          <div className="admin-header-actions">
            <button className="btn-add-product" onClick={() => setIsAddProductModalOpen(true)}>
              <Plus size={16} /> Add New Design
            </button>
            <button className="btn-exit-admin" onClick={() => navigate('home')}>
              View Live Store &rarr;
            </button>
          </div>
        </div>

        {/* Metrics KPI Cards matching Master Design Board */}
        <div className="admin-metrics-grid">
          <div className="metric-card-lux">
            <div className="metric-icon-box burgundy">
              <ShoppingBag size={22} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Orders</span>
              <h3 className="metric-value">248</h3>
              <span className="metric-trend"><TrendingUp size={12} /> Live Orders Volume</span>
            </div>
          </div>

          <div className="metric-card-lux">
            <div className="metric-icon-box gold">
              <DollarSign size={22} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Revenue</span>
              <h3 className="metric-value">₹4,96,320</h3>
              <span className="metric-trend">Across All Channels</span>
            </div>
          </div>

          <div className="metric-card-lux">
            <div className="metric-icon-box rose">
              <Package size={22} />
            </div>
            <div className="metric-info">
              <span className="metric-label">Products</span>
              <h3 className="metric-value">632</h3>
              <span className="metric-trend">{inStockCount} In Stock Available</span>
            </div>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="admin-tabs-nav-bar">
          <button
            className={`admin-tab-btn ${adminTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setAdminTab('inventory')}
          >
            <Package size={16} /> Inventory &amp; Designs ({products.length})
          </button>
          <button
            className={`admin-tab-btn ${adminTab === 'orders' ? 'active' : ''}`}
            onClick={() => setAdminTab('orders')}
          >
            <ShoppingBag size={16} /> Customer Orders ({orders.length})
          </button>
          <button
            className={`admin-tab-btn ${adminTab === 'announcements' ? 'active' : ''}`}
            onClick={() => setAdminTab('announcements')}
          >
            <Megaphone size={16} /> Top Banners &amp; Promos
          </button>
        </div>

        {/* Tab 1: Inventory Table */}
        {adminTab === 'inventory' && (
          <div className="admin-table-container">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Jewel Design</th>
                  <th>SKU</th>
                  <th>Category</th>
                  <th>Metal &amp; Purity</th>
                  <th>Price (INR)</th>
                  <th>Stock Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="product-cell">
                      <img src={p.primaryImage} alt={p.name} className="admin-table-thumb" />
                      <div>
                        <strong>{p.name}</strong>
                        <span className="badge-micro">{p.badge}</span>
                      </div>
                    </td>
                    <td><code>{p.sku}</code></td>
                    <td>{p.category}</td>
                    <td>{p.metal}</td>
                    <td>
                      <strong>₹{p.price.toLocaleString('en-IN')}</strong>
                      {p.originalPrice && <span className="old-price-table">₹{p.originalPrice.toLocaleString('en-IN')}</span>}
                    </td>
                    <td>
                      <button
                        className={`stock-toggle-btn ${p.inStock ? 'instock' : 'outofstock'}`}
                        onClick={() => adminUpdateProduct(p.id, { inStock: !p.inStock })}
                      >
                        {p.inStock ? 'In Stock' : 'Out of Stock'}
                      </button>
                    </td>
                    <td className="actions-cell">
                      <button
                        className="btn-action-delete"
                        onClick={() => {
                          if (confirm(`Remove "${p.name}" from catalog?`)) {
                            adminDeleteProduct(p.id);
                          }
                        }}
                        title="Delete product"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Customer Orders Table */}
        {adminTab === 'orders' && (
          <div className="admin-table-container">
            <table className="admin-data-table">
              <thead>
                <tr>
                  <th>Order Reference</th>
                  <th>Date</th>
                  <th>Customer Details</th>
                  <th>Items Purchased</th>
                  <th>Payment Method</th>
                  <th>Total Amount</th>
                  <th>Dispatch Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((ord) => (
                  <tr key={ord.orderId}>
                    <td><strong>#{ord.orderId}</strong><br /><small>{ord.trackingNumber}</small></td>
                    <td>{ord.date}</td>
                    <td>
                      <strong>{ord.address.name}</strong><br />
                      <small>{ord.address.city}, {ord.address.state} - {ord.address.pincode}</small>
                    </td>
                    <td>
                      {ord.items.map((it, idx) => (
                        <div key={idx} className="order-line-item-desc">
                          {it.quantity}x {it.product.name}
                        </div>
                      ))}
                    </td>
                    <td>{ord.paymentMethod}</td>
                    <td><strong>₹{ord.total.toLocaleString('en-IN')}</strong></td>
                    <td>
                      <select
                        value={ord.status}
                        onChange={(e) => updateOrderStatus(ord.orderId, e.target.value)}
                        className="status-selector-lux"
                      >
                        <option value="Placed">Placed</option>
                        <option value="In Atelier">In Atelier</option>
                        <option value="Shipped">Dispatched</option>
                        <option value="Delivered">Delivered</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 3: Announcements Banner Manager */}
        {adminTab === 'announcements' && (
          <div className="announcements-admin-card">
            <h3>Manage Announcement Ticker</h3>
            <p>Each line below will rotate across the top announcement bar every 4.5 seconds:</p>

            <form onSubmit={handleSaveAnnouncements}>
              <textarea
                rows={6}
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                className="announcements-textarea"
              />
              <button type="submit" className="btn-lux-primary">
                Save Announcement Changes
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Add Product Modal */}
      {isAddProductModalOpen && (
        <div className="admin-modal-overlay" onClick={() => setIsAddProductModalOpen(false)}>
          <div className="admin-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>Add New Jewellery Design</h3>
              <button onClick={() => setIsAddProductModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form className="add-product-form" onSubmit={handleCreateProduct}>
              <div className="form-field-group">
                <label>Design Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Celestial Crescent Choker"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                />
              </div>

              <div className="form-field-group">
                <label>Subtitle / Gemstone Details</label>
                <input
                  type="text"
                  placeholder="e.g. 18K Champagne Gold with Solitaire Drop"
                  value={newProduct.subtitle}
                  onChange={(e) => setNewProduct({ ...newProduct, subtitle: e.target.value })}
                />
              </div>

              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Category *</label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  >
                    <option value="Necklaces">Necklaces</option>
                    <option value="Earrings">Earrings</option>
                    <option value="Rings">Rings</option>
                    <option value="Bracelets">Bracelets</option>
                    <option value="Bangles">Bangles</option>
                    <option value="Pendants">Pendants</option>
                    <option value="Jewellery Sets">Jewellery Sets</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label>Selling Price (INR ₹) *</label>
                  <input
                    type="number"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: parseInt(e.target.value, 10) || 0 })}
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="form-field-group">
                  <label>Metal Purity</label>
                  <select
                    value={newProduct.metal}
                    onChange={(e) => setNewProduct({ ...newProduct, metal: e.target.value })}
                  >
                    <option value="18K Rose Gold">18K Rose Gold</option>
                    <option value="18K Champagne Gold">18K Champagne Gold</option>
                    <option value="925 Sterling Silver">925 Sterling Silver</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label>Badge</label>
                  <select
                    value={newProduct.badge}
                    onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })}
                  >
                    <option value="New">New</option>
                    <option value="Bestseller">Bestseller</option>
                    <option value="Signature">Signature</option>
                    <option value="Trending">Trending</option>
                    <option value="Exclusive">Exclusive</option>
                  </select>
                </div>
              </div>

              <div className="form-field-group">
                <label>Primary Image URL</label>
                <input
                  type="text"
                  value={newProduct.primaryImage}
                  onChange={(e) => setNewProduct({ ...newProduct, primaryImage: e.target.value })}
                />
              </div>

              <div className="form-field-group">
                <label>Description</label>
                <textarea
                  rows={3}
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                />
              </div>

              <div className="modal-actions-row">
                <button type="button" className="btn-cancel" onClick={() => setIsAddProductModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-lux-primary">
                  Publish to Catalog &rarr;
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
