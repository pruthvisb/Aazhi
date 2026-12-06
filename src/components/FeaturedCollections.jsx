import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

const COLLECTION_TABS = [
  { id: 'New Arrivals', label: 'New Arrivals' },
  { id: 'Best Sellers', label: 'Best Sellers' },
  { id: 'Trending Now', label: 'Trending Now' },
  { id: 'Festive Collection', label: 'Festive Collection' }
];

export default function FeaturedCollections() {
  const { products, navigate } = useStore();
  const [activeTab, setActiveTab] = useState('New Arrivals');

  // Filter products based on active collection tab
  const filteredProducts = products.filter((p) => {
    if (activeTab === 'New Arrivals') return p.collection === 'New Arrivals' || p.badge === 'New';
    if (activeTab === 'Best Sellers') return p.collection === 'Best Sellers' || p.badge === 'Signature' || p.badge === 'Bestseller';
    if (activeTab === 'Trending Now') return p.collection === 'Trending Now' || p.badge === 'Trending';
    if (activeTab === 'Festive Collection') return p.collection === 'Festive Collection' || p.badge === 'Festive';
    return true;
  });

  const displayList = filteredProducts.length > 0 ? filteredProducts.slice(0, 4) : products.slice(0, 4);

  return (
    <section className="featured-collections-section" aria-label="Curated Collections">
      <div className="container-lux">
        <div className="section-title-lockup">
          <h2 className="section-heading-primary">Featured Collections</h2>
        </div>

        {/* Collection Filter Tabs */}
        <div className="collection-tabs-scroll-bar centered-tabs" role="tablist">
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

        {/* 4-Card Product Grid matching Master Board */}
        <div className="featured-grid-4-col">
          {displayList.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
