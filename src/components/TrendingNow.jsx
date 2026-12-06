import React from 'react';
import { useStore } from '../context/StoreContext';
import ProductCard from './ProductCard';

/**
 * PROJECT AAZHI — TRENDING NOW SECTION
 * Matching Master Design Board layout:
 * 3 Product Cards: ₹4,299, ₹2,199, ₹3,499
 */
export default function TrendingNow() {
  const { products } = useStore();

  // Take the 3 primary trending items matching the design board
  const trendingItems = products.slice(0, 3);

  return (
    <section className="trending-now-section" aria-label="Trending Now">
      <div className="container-lux">
        <div className="section-title-lockup">
          <h2 className="section-heading-primary">Trending Now</h2>
        </div>

        <div className="trending-cards-grid-3">
          {trendingItems.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
