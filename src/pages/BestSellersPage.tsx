import React, {useMemo, useState} from 'react';
import {ArrowRight, Award} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {ProductCard} from '../components/ProductCard';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {formatMoney} from '../utils/currency';

export function BestSellersPage() {
  const {products, navigate} = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');

  const rankedBestSellers = useMemo(() => {
    const base = products
      .filter((p) => p.bestSeller || p.salesCount > 0)
      .sort((a, b) => {
        if (b.bestSeller !== a.bestSeller) return Number(b.bestSeller) - Number(a.bestSeller);
        return b.salesCount - a.salesCount;
      });
    return selectedCategory === 'All'
      ? base
      : base.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    products.filter((p) => p.bestSeller || p.salesCount > 0).forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [products]);

  const topThree = useMemo(
    () =>
      [...products]
        .filter((p) => p.bestSeller || p.salesCount > 0)
        .sort((a, b) => b.salesCount - a.salesCount)
        .slice(0, 3),
    [products],
  );

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-8 lg:py-14">
      <Breadcrumbs items={[{label: 'Best Sellers'}]} className="mb-6" />

      <div className="border-b border-[#E2DDD3] pb-8">
        <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          <Award className="h-3.5 w-3.5" />
          <span>Collector Favorites Ranked by Studio Orders</span>
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
          Best Sellers
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#59544C]">
          Our most-commissioned architectural essentials, ranked directly by cumulative edition orders across listening rooms, residences, and hospitality studios.
        </p>
      </div>

      {/* Numbered Podium Showcase */}
      {topThree.length > 0 && (
        <section className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {topThree.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between border border-[#D4CEC2] bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#8B5E34]">
                    0{idx + 1}. Most Collected
                  </span>
                  <span className="font-mono tabular-nums text-[#59544C]">
                    {item.salesCount} studio orders
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/products/${item.slug}`)}
                  className="mt-4 block aspect-[4/3] w-full overflow-hidden border border-[#EFECE4]"
                >
                  <StudioImage
                    src={item.images[0] || ''}
                    alt={item.title}
                    containerClassName="h-full w-full"
                  />
                </button>

                <h2 className="mt-4 font-serif text-2xl font-medium text-[#161513]">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-[#59544C]">
                  {item.shortDesc}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EFECE4] pt-4">
                <span className="font-mono text-sm font-medium tabular-nums text-[#161513]">
                  {formatMoney(item.priceCents)}
                </span>
                <button
                  type="button"
                  onClick={() => navigate(`/products/${item.slug}`)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:text-[#8B5E34]"
                >
                  <span>View Object</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* Full Best-Sellers Catalog Grid */}
      <section className="mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-5">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`border px-3.5 py-2 text-xs font-medium tracking-[0.06em] whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'border-[#161513] bg-[#161513] text-[#F8F6F2]'
                    : 'border-[#CFC8BA] bg-white text-[#59544C] hover:border-[#161513]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <span className="font-mono text-xs tabular-nums text-[#59544C]">
            {rankedBestSellers.length} signature pieces
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {rankedBestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
