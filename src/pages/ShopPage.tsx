import React, {useMemo, useState, useEffect} from 'react';
import {RotateCcw, Search, SlidersHorizontal} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {ProductCard} from '../components/ProductCard';
import {useStore} from '../context/StoreContext';
import {STORE_CATEGORIES, STORE_COLLECTIONS} from '../data/catalogData';

interface ShopPageProps {
  mode?: 'all' | 'new-arrivals' | 'best-sellers' | 'collections';
}

export function ShopPage({mode = 'all'}: ShopPageProps) {
  const {currentPath, products, productsLoading, navigate} = useStore();

  const searchParams = useMemo(() => {
    const idx = currentPath.indexOf('?');
    return new URLSearchParams(idx >= 0 ? currentPath.slice(idx) : '');
  }, [currentPath]);

  const catalogMaxDollars = useMemo(() => {
    const maxCents = products.reduce((max, p) => Math.max(max, p.priceCents), 0);
    return Math.max(1200, Math.ceil(maxCents / 100 / 50) * 50);
  }, [products]);

  const [queryText, setQueryText] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('category') || 'All',
  );
  const [selectedCollection, setSelectedCollection] = useState<string>(
    searchParams.get('collection') || 'All',
  );
  const [maxPriceDollars, setMaxPriceDollars] = useState<number>(catalogMaxDollars);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'price-asc' | 'price-desc'>('featured');
  const [visibleLimit, setVisibleLimit] = useState(9);

  useEffect(() => {
    setMaxPriceDollars((prev) => (prev < catalogMaxDollars ? catalogMaxDollars : prev));
  }, [catalogMaxDollars]);

  useEffect(() => {
    setQueryText(searchParams.get('q') || '');
    setSelectedCategory(searchParams.get('category') || 'All');
    setSelectedCollection(searchParams.get('collection') || 'All');
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const list = products.filter((p) => {
      if (mode === 'new-arrivals' && !p.newArrival) return false;
      if (mode === 'best-sellers' && !p.bestSeller) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (selectedCollection !== 'All' && p.collection !== selectedCollection) return false;
      if (p.priceCents > maxPriceDollars * 100) return false;
      if (inStockOnly && p.totalStock <= 0) return false;
      if (q) {
        const hay = `${p.title} ${p.category} ${p.collection} ${p.shortDesc} ${p.materials} ${p.sku}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.priceCents - b.priceCents);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.priceCents - a.priceCents);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => Number(b.newArrival) - Number(a.newArrival));
    } else {
      sorted.sort((a, b) => b.salesCount - a.salesCount);
    }
    return sorted;
  }, [
    products,
    mode,
    selectedCategory,
    selectedCollection,
    maxPriceDollars,
    inStockOnly,
    queryText,
    sortBy,
  ]);

  const visibleProducts = filteredProducts.slice(0, visibleLimit);

  const resetFilters = () => {
    setQueryText('');
    setSelectedCategory('All');
    setSelectedCollection('All');
    setMaxPriceDollars(catalogMaxDollars);
    setInStockOnly(false);
    setSortBy('featured');
    navigate('/shop');
  };

  const pageHeading =
    mode === 'new-arrivals'
      ? 'New Arrivals'
      : mode === 'best-sellers'
      ? 'Best Sellers'
      : mode === 'collections'
      ? 'Material Collections'
      : 'Studio Catalog';

  const pageDescription =
    mode === 'new-arrivals'
      ? 'Recent small-batch releases from our woodworking, ceramic kiln, and acoustic workshops.'
      : mode === 'best-sellers'
      ? 'Enduring collector favorites trusted across quiet residential and architectural interiors.'
      : mode === 'collections'
      ? 'Curated object groupings unified by raw alabaster, brushed aluminum, Tuscan hide, and basalt stoneware.'
      : 'Browse every active VEYORA edition by discipline, material finish, price, and availability.';

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-8 lg:py-14">
      <Breadcrumbs items={[{label: pageHeading}]} className="mb-6" />

      {/* Page Header */}
      <div className="border-b border-[#E2DDD3] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          VEYORA Storefront
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
              {pageHeading}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#59544C]">
              {pageDescription}
            </p>
          </div>
          <p className="font-mono text-xs tabular-nums text-[#59544C]">
            Showing {visibleProducts.length} of {filteredProducts.length} pieces
          </p>
        </div>

        {/* Collection Quick-Switch Strip on Collections Route */}
        {mode === 'collections' && (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {STORE_COLLECTIONS.map((col) => {
              const active = selectedCollection === col.name;
              return (
                <button
                  key={col.id}
                  type="button"
                  onClick={() =>
                    setSelectedCollection(active ? 'All' : col.name)
                  }
                  className={`border p-3 text-left transition-colors ${
                    active
                      ? 'border-[#161513] bg-[#161513] text-[#F8F6F2]'
                      : 'border-[#CFC8BA] bg-white text-[#161513] hover:border-[#161513]'
                  }`}
                >
                  <p className="text-[10px] uppercase tracking-[0.14em] opacity-75">
                    {col.itemLabel}
                  </p>
                  <p className="mt-1 font-serif text-base font-medium">{col.name}</p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Filters & Sorting Toolbar */}
      <div className="mt-8 flex flex-col gap-5 border-b border-[#E2DDD3] pb-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {STORE_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`border px-3.5 py-2 text-xs font-medium tracking-[0.06em] transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#161513] bg-[#161513] text-[#F8F6F2]'
                    : 'border-[#CFC8BA] bg-transparent text-[#59544C] hover:border-[#161513] hover:text-[#161513]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search, Price, Availability & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B8478]" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Filter by keyword or SKU"
              className="h-9 w-48 border border-[#CFC8BA] bg-white pl-8 pr-3 text-xs text-[#161513] focus:border-[#161513] focus:outline-none sm:w-56"
            />
          </div>

          <label className="flex items-center gap-2 border border-[#CFC8BA] bg-white px-3 py-1.5 text-xs text-[#161513]">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#59544C]" />
            <span>Max:</span>
            <span className="font-mono tabular-nums">${maxPriceDollars}</span>
            <input
              type="range"
              min={150}
              max={catalogMaxDollars}
              step={50}
              value={maxPriceDollars}
              onChange={(e) => setMaxPriceDollars(Number(e.target.value))}
              className="w-20 accent-[#161513]"
            />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 border border-[#CFC8BA] bg-white px-3 py-2 text-xs text-[#161513]">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#1E4638]"
            />
            <span>In Stock</span>
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort products"
            className="h-9 border border-[#CFC8BA] bg-white px-3 text-xs text-[#161513] focus:border-[#161513] focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Product Grid / Skeletons / Empty State */}
      {productsLoading && products.length === 0 ? (
        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({length: 6}).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="aspect-[4/3] w-full animate-pulse border border-[#E2DDD3] bg-[#EFECE4]" />
              <div className="h-4 w-2/3 animate-pulse bg-[#EFECE4]" />
              <div className="h-4 w-1/3 animate-pulse bg-[#EFECE4]" />
            </div>
          ))}
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="mt-14 border border-[#E2DDD3] bg-white px-6 py-16 text-center">
          <p className="font-serif text-2xl text-[#161513]">No objects match those criteria</p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#59544C]">
            Try widening your price ceiling or clearing active category and collection filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 inline-flex items-center gap-2 bg-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>
      ) : (
        <>
          <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length > visibleLimit && (
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 6)}
                className="border border-[#161513] px-8 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:bg-[#161513] hover:text-[#F8F6F2]"
              >
                Load More Pieces
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
