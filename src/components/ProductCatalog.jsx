import React from 'react';
import { ShoppingBag } from 'lucide-react';

const CATALOG_PRODUCTS = [
  {
    id: 1,
    name: 'The Grand Aazhi Lotus Pendant',
    category: 'Pendants &bull; 18K Rose Gold',
    price: '$3,450',
    tag: 'Signature',
    image: '/assets/logo.jpg',
    desc: 'Deep burgundy velvet background with hand-sculpted rose gold lotus petals and solitaire dewdrop.'
  },
  {
    id: 2,
    name: 'Ocean Whispers Teardrop Earrings',
    category: 'Earrings &bull; Fine Diamonds',
    price: '$2,180',
    tag: 'Bespoke',
    image: '/assets/logo_transparent.png',
    isTransparent: true,
    desc: 'Curved rose gold crests cascading with solitaire dewdrop gems and brilliant starlight facets.'
  },
  {
    id: 3,
    name: 'Burgundy Blossom Statement Ring',
    category: 'Rings &bull; Burgundy Tourmaline',
    price: '$4,890',
    tag: 'Haute Joaillerie',
    image: '/assets/logo.jpg',
    desc: 'Nine concentric layered lotus petals converging into a dazzling golden-white starlight pinnacle.'
  }
];

export default function ProductCatalog({ onAddToCart }) {
  return (
    <section id="catalog" className="catalog-section">
      <div className="section-header-block">
        <span className="section-eyebrow">CURATED HAUTE JOAILLERIE</span>
        <h2 className="section-headline">The Rose Gold &amp; Burgundy Anthology</h2>
        <p className="section-description">
          Intricate ocean-inspired motifs sculpted from certified recycled 18K rose gold and rare burgundy gemstones.
        </p>
      </div>

      <div className="catalog-grid">
        {CATALOG_PRODUCTS.map((product) => (
          <article key={product.id} className="catalog-card">
            <div className="card-artwork">
              <span className="card-badge">{product.tag}</span>
              <img
                src={product.image}
                alt={product.name}
                className={`card-img ${product.isTransparent ? 'pad-transparent' : ''}`}
              />
            </div>

            <div className="card-body">
              <span
                className="card-category"
                dangerouslySetInnerHTML={{ __html: product.category }}
              />
              <h3 className="card-title">{product.name}</h3>
              <p className="card-description">{product.desc}</p>

              <div className="card-purchase-row">
                <span className="card-price">{product.price}</span>
                <button
                  className="add-bag-btn"
                  onClick={() => onAddToCart(product.name)}
                >
                  <ShoppingBag size={13} /> Add to Bag
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
