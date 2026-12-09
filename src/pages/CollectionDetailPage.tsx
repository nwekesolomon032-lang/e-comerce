import React, {useMemo, useState} from 'react';
import {ArrowLeft, ArrowRight} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {ProductCard} from '../components/ProductCard';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {STORE_COLLECTIONS} from '../data/catalogData';

interface CollectionDetailPageProps {
  slug: string;
}

export function CollectionDetailPage({slug}: CollectionDetailPageProps) {
  const {products, navigate} = useStore();
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const collection = useMemo(
    () => STORE_COLLECTIONS.find((c) => c.id === slug),
    [slug],
  );

  const collectionProducts = useMemo(() => {
    if (!collection) return [];
    const list = products.filter((p) => {
      if (p.collection !== collection.name) return false;
      if (inStockOnly && p.totalStock <= 0) return false;
      return true;
    });
    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.priceCents - b.priceCents);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.priceCents - a.priceCents);
    else sorted.sort((a, b) => b.salesCount - a.salesCount);
    return sorted;
  }, [collection, products, inStockOnly, sortBy]);

  if (!collection) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-20 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#8B5E34]">
          Collection Not Found
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-[#161513]">
          That collection archive does not exist
        </h1>
        <p className="mt-3 text-sm text-[#59544C]">
          Browse our active VEYORA material disciplines below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
          >
            All Collections
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="border border-[#CFC8BA] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#161513]"
          >
            Full Catalog
          </button>
        </div>
      </div>
    );
  }

  const otherCollections = STORE_COLLECTIONS.filter((c) => c.id !== collection.id).slice(0, 3);

  return (
    <div>
      {/* Editorial Collection Hero */}
      <section className="border-b border-[#E2DDD3] bg-[#EFECE4]">
        <div className="mx-auto max-w-[1380px] px-5 pt-8 pb-12 sm:px-8 lg:pb-16">
          <Breadcrumbs
            items={[
              {label: 'Collections', to: '/collections'},
              {label: collection.name},
            ]}
            className="mb-8"
          />

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
                {collection.itemLabel} · {collection.origin}
              </p>
              <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#161513] sm:text-5xl">
                {collection.name}
              </h1>
              <p className="mt-4 text-[15px] leading-relaxed text-[#59544C]">
                {collection.story}
              </p>

              <div className="mt-6 border-t border-[#D4CEC2] pt-4 text-xs text-[#59544C]">
                <span className="font-semibold uppercase tracking-[0.1em] text-[#161513]">
                  Material Focus:{' '}
                </span>
                <span>{collection.materialsFocus}</span>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/collections')}
                  className="inline-flex items-center gap-2 border border-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:bg-[#161513] hover:text-[#F8F6F2]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Collections</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] border border-[#D4CEC2]">
                <StudioImage
                  src={collection.image}
                  alt={collection.name}
                  loading="eager"
                  containerClassName="h-full w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Collection Pieces Grid */}
      <section className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 lg:py-16">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-5">
          <p className="font-mono text-xs tabular-nums text-[#59544C]">
            {collectionProducts.length}{' '}
            {collectionProducts.length === 1 ? 'edition' : 'editions'} in {collection.name}
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 border border-[#CFC8BA] bg-white px-3 py-2 text-xs text-[#161513]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#1E4638]"
              />
              <span>In Stock Only</span>
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort collection items"
              className="h-9 border border-[#CFC8BA] bg-white px-3 text-xs text-[#161513] focus:border-[#161513] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {collectionProducts.length === 0 ? (
          <div className="mt-10 border border-[#E2DDD3] bg-white p-12 text-center">
            <p className="font-serif text-2xl text-[#161513]">
              No matching pieces currently in stock
            </p>
            <button
              type="button"
              onClick={() => setInStockOnly(false)}
              className="mt-5 bg-[#161513] px-6 py-2.5 text-xs uppercase tracking-[0.12em] text-[#F8F6F2]"
            >
              Show All Pieces
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {collectionProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Explore Companion Collections */}
        <div className="mt-20 border-t border-[#E2DDD3] pt-14">
          <h2 className="font-serif text-3xl font-medium text-[#161513]">
            Other VEYORA Collections
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {otherCollections.map((other) => (
              <button
                key={other.id}
                type="button"
                onClick={() => navigate(`/collections/${other.id}`)}
                className="group border border-[#E2DDD3] bg-white p-4 text-left transition-colors hover:border-[#161513]"
              >
                <div className="aspect-[16/10] overflow-hidden border border-[#EFECE4]">
                  <StudioImage
                    src={other.image}
                    alt={other.name}
                    containerClassName="h-full w-full"
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-3 text-[10px] uppercase tracking-[0.14em] text-[#8B5E34]">
                  {other.itemLabel}
                </p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="font-serif text-xl font-medium text-[#161513]">
                    {other.name}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#8B8478] transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
