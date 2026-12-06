import React from 'react';
import { ShieldCheck, RotateCcw, Award, Truck } from 'lucide-react';
import { TRUST_HIGHLIGHTS } from '../data/products';

const ICON_MAP = {
  Truck: Truck,
  RotateCcw: RotateCcw,
  ShieldCheck: ShieldCheck,
  Award: Award
};

export default function TrustBadges() {
  return (
    <section className="trust-badges-section" aria-label="Customer Guarantees">
      <div className="container-lux">
        <div className="trust-badges-grid">
          {TRUST_HIGHLIGHTS.map((item, idx) => {
            const IconComp = ICON_MAP[item.icon] || ShieldCheck;
            return (
              <div key={idx} className="trust-card">
                <div className="trust-icon-wrap">
                  <IconComp size={22} />
                </div>
                <div className="trust-text-stack">
                  <h4 className="trust-card-title">{item.title}</h4>
                  <p className="trust-card-desc">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
