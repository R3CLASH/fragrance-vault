import Link from 'next/link';
import type { Product } from '@/lib/strapi';

export type Range = { slug: string; title: string; label: string; count: number; bottles: Product[] };
export type House = { slug: string; name: string; count: number; bottle: Product | null };

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);

/** Two lit display cases, one per range. Three bottles stand in each and fan out when you reach for the case. */
export function Ranges({ ranges }: { ranges: Range[] }) {
  if (!ranges.length) return null;
  return (
    <section className="ranges" id="ranges">
      <div className="wrap section">
        <h2 className="ranges-title">Find the one that's <span className="gold-text">yours</span></h2>
        <div className="ranges-grid">
          {ranges.map((r) => (
            <Link key={r.slug} href={`/shop?category=${r.slug}`} className={`range range-${r.slug}`}>
              <span className="range-glow" aria-hidden="true" />
              <span className="range-head">
                <span className="range-name">{r.title}</span>
                <span className="range-count">{r.count} {r.count === 1 ? 'perfume' : 'perfumes'}</span>
              </span>
              <span className="range-case" aria-hidden="true">
                {r.bottles.map((p, i) => (
                  <span className="range-b" key={p.id} style={{ '--k': i - (r.bottles.length - 1) / 2 } as React.CSSProperties}>
                    {p.image ? <img src={p.image.url} alt="" loading="lazy" decoding="async" width={p.image.width} height={p.image.height} /> : null}
                  </span>
                ))}
              </span>
              <span className="range-go">{r.label}<Arrow /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Shop by house: a lit shelf per house with its signature bottle. The rest of the houses share the last shelf. */
export function Houses({ houses }: { houses: House[] }) {
  if (!houses.length) return null;
  const shown = houses.length > 8 ? houses.slice(0, 7) : houses;
  const more = houses.slice(shown.length);
  return (
    <section className="houses" id="houses">
      <div className="wrap section">
        <div className="sec-head">
          <h2>Shop by house</h2>
          <Link className="more" href="/shop">Browse every perfume</Link>
        </div>
        <div className="shelves">
          {shown.map((h) => (
            <Link key={h.slug} href={`/shop?brand=${h.slug}`} className="shelf">
              <span className="shelf-name">{h.name}</span>
              <span className="shelf-bottle" aria-hidden="true">
                {h.bottle?.image ? <img src={h.bottle.image.url} alt="" loading="lazy" decoding="async" width={h.bottle.image.width} height={h.bottle.image.height} /> : <b>{h.name.charAt(0)}</b>}
              </span>
              <span className="shelf-foot">{h.count} {h.count === 1 ? 'perfume' : 'perfumes'}<Arrow /></span>
            </Link>
          ))}
          {more.length ? (
            <div className="shelf shelf-more">
              <span className="shelf-name">{more.length} more houses</span>
              <ul>
                {more.map((h) => <li key={h.slug}><Link href={`/shop?brand=${h.slug}`}>{h.name}</Link></li>)}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
