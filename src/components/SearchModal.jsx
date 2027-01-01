import React, { useState } from 'react';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const POPULAR_SEARCHES = [
  'Tulip Necklace',
  'Pink Pendant',
  'Rice-Bead Chain',
  'Green Stone Pendant',
  'Butterfly Necklace',
  'Layered Necklace',
  'Anti-Tarnish Jewellery',
  'Artificial Flower Jewellery'
];

export default function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, products, navigate, setCatalogFilters } = useStore();
  const [searchTerm, setSearchTerm] = useState('');

  if (!isSearchOpen) return null;

  const liveResults = searchTerm.trim().length > 1
    ? products.filter((p) =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.stone?.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 5)
    : [];

  const handleSearchSubmit = (term) => {
    const q = term || searchTerm;
    if (q) {
      setCatalogFilters((prev) => ({ ...prev, searchQuery: q, category: 'All', collection: 'All' }));
      setIsSearchOpen(false);
      navigate('catalog');
    }
  };

  return (
    <div className="search-modal-overlay" onClick={() => setIsSearchOpen(false)}>
      <div className="search-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-header">
          <Search size={22} className="search-glass-icon" />
          <input
            type="text"
            autoFocus
            placeholder="Search for jewellery, gemstones, or collections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSearchSubmit();
            }}
          />
          <button
            className="search-close-btn"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
          >
            <X size={22} />
          </button>
        </div>

        {/* Live Search Suggestions */}
        {liveResults.length > 0 && (
          <div className="search-live-results">
            <span className="results-heading">Matching Atelier Designs:</span>
            <div className="results-list">
              {liveResults.map((item) => (
                <div
                  key={item.id}
                  className="search-result-row"
                  onClick={() => {
                    setIsSearchOpen(false);
                    navigate('product-detail', item.id);
                  }}
                >
                  <img src={item.primaryImage} alt={item.name} />
                  <div className="result-text">
                    <h5>{item.name}</h5>
                    <span>{item.category} &bull; {item.metal}</span>
                  </div>
                  <span className="result-price">₹{item.price.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <button
              className="view-all-matches-btn"
              onClick={() => handleSearchSubmit()}
            >
              View all results for "{searchTerm}" <ArrowRight size={14} />
            </button>
          </div>
        )}

        {/* Popular Tags */}
        <div className="popular-searches-box">
          <span className="popular-tagline">Trending Searches:</span>
          <div className="popular-tags-flex">
            {POPULAR_SEARCHES.map((tag) => (
              <button
                key={tag}
                className="popular-search-pill"
                onClick={() => handleSearchSubmit(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
