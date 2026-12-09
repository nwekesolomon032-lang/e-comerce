import React, {useEffect, useMemo, useState} from 'react';
import {RotateCcw, Search, X} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {ProductCard} from '../components/ProductCard';
import {useStore} from '../context/StoreContext';
import {STORE_CATEGORIES} from '../data/catalogData';

const QUICK_KEYWORDS = ['Alabaster', 'Aluminum', 'Tuscan', 'Stoneware', 'Merino', 'Bronze'];

export function SearchPage() {
  const {currentPath, products, navigate} = useStore();

  const initialQuery = useMemo(() => {
    const idx = currentPath.indexOf('?');
    return new URLSearchParams(idx >= 0 ? currentPath.slice(idx) : '').get('q') || '';
  }, [currentPath]);

  const [queryInput, setQueryInput] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc'>('relevance');

  useEffect(() => {
    setQueryInput(initialQuery);
  }, [initialQuery]);

  const commitQueryToUrl = (val: string) => {
    const trimmed = val.trim();
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/search');
  };

  const results = useMemo(() => {
    const terms = queryInput
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const matched = products.filter((p) => {
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (inStockOnly && p.totalStock <= 0) return false;
      if (terms.length === 0) return true;
      const haystack = `${p.title} ${p.sku} ${p.category} ${p.collection} ${p.shortDesc} ${p.description} ${p.materials}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });

    const sorted = [...matched];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.priceCents - b.priceCents);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.priceCents - a.priceCents);
    else sorted.sort((a, b) => b.salesCount - a.salesCount);
    return sorted;
  }, [products, queryInput, selectedCategory, inStockOnly, sortBy]);

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-8 lg:py-14">
      <Breadcrumbs items={[{label: 'Search'}]} className="mb-6" />

      <div className="border-b border-[#E2DDD3] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          Catalog Index
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
          Search VEYORA
        </h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            commitQueryToUrl(queryInput);
          }}
          className="mt-6 flex max-w-3xl gap-3"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#59544C]" />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search by object name, material, SKU (e.g. VY-AUD-01), or collection..."
              className="h-12 w-full border border-[#CFC8BA] bg-white pl-11 pr-10 text-sm text-[#161513] placeholder:text-[#8B8478] focus:border-[#161513] focus:outline-none"
            />
            {queryInput && (
              <button
                type="button"
                onClick={() => {
                  setQueryInput('');
                  commitQueryToUrl('');
                }}
                aria-label="Clear search query"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B8478] hover:text-[#161513]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="h-12 bg-[#161513] px-7 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
          >
            Search
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[#8B8478]">Popular materials:</span>
          {QUICK_KEYWORDS.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => {
                setQueryInput(kw);
                commitQueryToUrl(kw);
              }}
              className="border border-[#CFC8BA] bg-white px-2.5 py-1 text-xs text-[#161513] hover:border-[#161513]"
            >
              {kw}
            </button>
          ))}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-5">
        <div className="flex flex-wrap gap-2">
          {STORE_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`border px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                selectedCategory === cat
                  ? 'border-[#161513] bg-[#161513] text-[#F8F6F2]'
                  : 'border-[#CFC8BA] bg-white text-[#59544C] hover:border-[#161513]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-[#59544C]">
            {results.length} {results.length === 1 ? 'result' : 'results'}
          </span>

          <label className="inline-flex cursor-pointer items-center gap-2 border border-[#CFC8BA] bg-white px-3 py-1.5 text-xs text-[#161513]">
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
            aria-label="Sort search results"
            className="h-9 border border-[#CFC8BA] bg-white px-3 text-xs text-[#161513]"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-14 border border-[#E2DDD3] bg-white px-6 py-16 text-center">
          <p className="font-serif text-2xl text-[#161513]">
            No pieces matched &ldquo;{queryInput}&rdquo;
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#59544C]">
            Try searching for a material like alabaster, stoneware, leather, or reset your active filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQueryInput('');
              setSelectedCategory('All');
              setInStockOnly(false);
              commitQueryToUrl('');
            }}
            className="mt-6 inline-flex items-center gap-2 bg-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Search</span>
          </button>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
