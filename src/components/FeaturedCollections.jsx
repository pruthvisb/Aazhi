import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

const COLLECTION_TABS = [
  { id: 'Featured Collections', label: 'Featured' },
  { id: 'New Arrivals', label: 'New Arrivals' },
  { id: 'Best Sellers', label: 'Best Sellers' },
  { id: 'Trending Now', label: 'Trending Now' },
  { id: 'Everyday Jewellery', label: 'Everyday Jewellery' },
  { id: 'Festive Collection', label: 'Festive Collection' }
];

export default function FeaturedCollections() {
  const { products, navigate } = useStore();
  const [activeTab, setActiveTab] = useState('Featured Collections');

  const filteredProducts = products.filter((p) => {
    if (activeTab === 'Featured Collections') return true;
    if (activeTab === 'New Arrivals') return p.collection === 'New Arrivals' || p.badge === 'New';
    if (activeTab === 'Best Sellers') return p.collection === 'Best Sellers' || p.badge === 'Signature' || p.badge === 'Bestseller';
    if (activeTab === 'Trending Now') return p.collection === 'Trending Now' || p.badge === 'Trending' || p.badge === 'New';
    if (activeTab === 'Everyday Jewellery') {
      return p.collection === 'Everyday Elegance' || /everyday|office|evening/i.test(p.occasion || '');
    }
    if (activeTab === 'Festive Collection') {
      return p.collection === 'Festive Collection' || /festive|bridal|wedding/i.test(p.occasion || '');
    }
    return true;
  });

  const displayList = filteredProducts.length > 0 ? filteredProducts.slice(0, 4) : products.slice(0, 4);

  return (
    <section className="featured-collections-section" aria-label="Curated Collections">
      <div className="container-lux">
        <div className="collection-header-row">
          <div className="section-title-lockup left-aligned">
            <span className="section-eyebrow-tag">PRODUCT DISCOVERY</span>
            <h2 className="section-heading-primary">Curated Collections</h2>
            <p className="section-heading-sub">
              Explore modern silhouettes organized by occasion, finish, and mood.
            </p>
          </div>

          <button
            className="view-full-catalog-link"
            onClick={() => navigate('catalog', null, {
              collection: activeTab === 'Featured Collections' ? 'All' : activeTab
            })}
          >
            View All <ArrowRight size={15} />
          </button>
        </div>

        {/* Collection Filter Tabs */}
        <div className="collection-tabs-scroll-bar" role="tablist" aria-label="Collection categories">
          {COLLECTION_TABS.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`collection-tab-pill ${activeTab === tab.id ? 'active-pill' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 4-Card Responsive Product Grid */}
        <div className="featured-grid-4-col">
          {displayList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
