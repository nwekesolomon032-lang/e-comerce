import React, {useMemo, useState} from 'react';
import {ArrowRight, Sparkles} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {ProductCard} from '../components/ProductCard';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {formatMoney} from '../utils/currency';

export function NewArrivalsPage() {
  const {products, navigate, addToCart} = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'latest' | 'price-asc' | 'price-desc'>('latest');

  const newArrivalProducts = useMemo(() => {
    const base = products.filter((p) => p.newArrival);
    const filtered =
      selectedCategory === 'All'
        ? base
        : base.filter((p) => p.category === selectedCategory);

    const sorted = [...filtered];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.priceCents - b.priceCents);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.priceCents - a.priceCents);
    return sorted;
  }, [products, selectedCategory, sortBy]);

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    products.filter((p) => p.newArrival).forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [products]);

  const spotlight = products.find((p) => p.newArrival) || products[0];

  return (
    <div>
      {/* Release Spotlight */}
      <section className="border-b border-[#E2DDD3] bg-[#EFECE4]">
        <div className="mx-auto max-w-[1380px] px-5 pt-8 pb-12 sm:px-8 lg:pb-16">
          <Breadcrumbs items={[{label: 'New Arrivals'}]} className="mb-8" />

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Edition 04 — Latest Studio Releases</span>
              </p>
              <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#161513] sm:text-5xl">
                New Arrivals
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#59544C]">
                Freshly bench-tested acoustic hardware, newly fired volcanic stoneware sets, and numbered lighting editions arriving directly from our partner workshops.
              </p>

              {spotlight && (
                <div className="mt-8 border border-[#D4CEC2] bg-[#F8F6F2] p-5">
                  <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#8B5E34]">
                    Featured Release · {spotlight.sku}
                  </p>
                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
                    <h2 className="font-serif text-2xl font-medium text-[#161513]">
                      {spotlight.title}
                    </h2>
                    <span className="font-mono text-base font-medium tabular-nums text-[#161513]">
                      {formatMoney(spotlight.priceCents)}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[#59544C]">
                    {spotlight.shortDesc}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${spotlight.slug}`)}
                      className="inline-flex items-center gap-2 bg-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638]"
                    >
                      <span>Inspect Edition</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(spotlight, spotlight.variants[0]?.id, 1, true)}
                      className="border border-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:bg-white"
                    >
                      Quick Add
                    </button>
                  </div>
                </div>
              )}
            </div>

            {spotlight && (
              <div className="lg:col-span-6">
                <button
                  type="button"
                  onClick={() => navigate(`/products/${spotlight.slug}`)}
                  className="block aspect-[4/3] w-full overflow-hidden border border-[#D4CEC2]"
                >
                  <StudioImage
                    src={spotlight.images[0] || ''}
                    alt={spotlight.title}
                    loading="eager"
                    containerClassName="h-full w-full"
                  />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filter & Grid */}
      <section className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 lg:py-16">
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

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs tabular-nums text-[#59544C]">
              {newArrivalProducts.length} releases
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort new arrivals"
              className="h-9 border border-[#CFC8BA] bg-white px-3 text-xs text-[#161513]"
            >
              <option value="latest">Sort: Release Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {newArrivalProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
