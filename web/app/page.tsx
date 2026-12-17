import { connection } from 'next/server';
import HomeExperience from '@/components/HomeExperience';
import type { House, Range } from '@/components/HomeSections';
import { getHome, getProducts, type Product } from '@/lib/strapi';

export default async function HomePage() {
  // Render on every visit instead of once at build time. A pre-built homepage was frozen with
  // no products whenever the CMS didn't answer during the build or a background refresh.
  // The CMS responses themselves are still cached for 30s in lib/strapi.ts, so this stays fast.
  await connection();

  const [home, all] = await Promise.all([getHome(), getProducts({ limit: 200 })]);
  let boxes = home.featuredProducts;
  if (boxes.length < 4) {
    const more = await getProducts({ featured: true, limit: 8 });
    const seen = new Set(boxes.map((b) => b.id));
    boxes = [...boxes, ...more.filter((p) => !seen.has(p.id))].slice(0, 4);
  }
  if (boxes.length < 4) {
    const seen = new Set(boxes.map((b) => b.id));
    boxes = [...boxes, ...all.filter((p) => !seen.has(p.id))].slice(0, 4);
  }
  // No hero product picked in the CMS (or it was deleted/unpublished): use the first box.
  if (!home.featuredProduct && boxes[0]) home.featuredProduct = boxes[0];

  // For Men / For Women: three bottles each, and how many perfumes are inside. Most of the range is unisex, so the
  // women's case names its trio by slug (the middle one is the centre bottle); a missing or sold-out pick falls back to
  // bottles made for that range first (gender), then featured ones.
  const ranges: Range[] = [
    { slug: 'for-him', title: 'For Men', label: 'Shop for men', picks: [] as string[] },
    { slug: 'for-her', title: 'For Women', label: 'Shop for women', picks: ['lattafa-yara-tous-eau-de-parfum', 'rasasi-hawas-for-her-edp', 'french-avenue-vulcan-baie'] },
  ].map(({ picks, ...r }) => {
    const inRange = all.filter((p) => p.categories.some((c) => c.slug === r.slug));
    const ok = (p: Product) => !!p.image && p.inStock;
    const picked = picks.map((slug) => inRange.find((p) => p.slug === slug)).filter((p): p is Product => !!p && ok(p));
    const rest = inRange.filter((p) => ok(p) && !picked.includes(p)).sort((a, b) => Number(b.gender === r.slug) - Number(a.gender === r.slug) || Number(b.featured) - Number(a.featured));
    return { ...r, count: inRange.length, bottles: [...picked, ...rest].slice(0, 3) };
  }).filter((r) => r.count > 0);

  const byHouse = new Map<string, House>();
  for (const p of all) {
    if (!p.brand) continue;
    const h = byHouse.get(p.brand.slug) || { slug: p.brand.slug, name: p.brand.name, count: 0, bottle: null };
    h.count++;
    // the house's face: its first featured bottle, else its first bottle in stock
    if (p.image && p.inStock && (!h.bottle || (p.featured && !h.bottle.featured))) h.bottle = p;
    byHouse.set(p.brand.slug, h);
  }
  const houses = [...byHouse.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  return <HomeExperience home={home} boxes={boxes} ranges={ranges} houses={houses} />;
}
