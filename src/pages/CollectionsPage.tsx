import React from 'react';
import {ArrowRight} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {STORE_COLLECTIONS} from '../data/catalogData';

export function CollectionsPage() {
  const {products, navigate} = useStore();

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-8 lg:py-14">
      <Breadcrumbs items={[{label: 'Collections'}]} className="mb-6" />

      <div className="border-b border-[#E2DDD3] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          Curated Material Disciplines
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h1 className="font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
              VEYORA Collections
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#59544C]">
              Every series is organized around raw material provenance—CNC-milled 6061 aluminum, Tuscan vegetable-tanned saddle hide, volcanic basalt clay, Aragon alabaster, and undyed Portuguese merino.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-2 border border-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:bg-[#161513] hover:text-[#F8F6F2] whitespace-nowrap self-start md:self-auto"
          >
            <span>Browse Full Catalog</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Editorial Collection Index */}
      <div className="mt-10 space-y-10">
        {STORE_COLLECTIONS.map((col, idx) => {
          const matchingCount = products.filter((p) => p.collection === col.name).length;
          const reverseLayout = idx % 2 === 1;

          return (
            <article
              key={col.id}
              className="grid grid-cols-1 border border-[#E2DDD3] bg-white lg:grid-cols-12"
            >
              <div
                className={`aspect-[16/10] w-full overflow-hidden border-b border-[#E2DDD3] lg:col-span-7 lg:aspect-auto lg:min-h-[340px] lg:border-b-0 ${
                  reverseLayout ? 'lg:order-2 lg:border-l' : 'lg:border-r'
                }`}
              >
                <button
                  type="button"
                  onClick={() => navigate(`/collections/${col.id}`)}
                  className="group block h-full w-full focus:outline-none"
                  aria-label={`Open ${col.name} collection`}
                >
                  <StudioImage
                    src={col.image}
                    alt={col.name}
                    containerClassName="h-full w-full"
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              </div>

              <div
                className={`flex flex-col justify-between p-6 sm:p-8 lg:col-span-5 lg:p-10 ${
                  reverseLayout ? 'lg:order-1' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em]">
                    <span className="font-medium text-[#8B5E34]">{col.itemLabel}</span>
                    <span className="font-mono tabular-nums text-[#59544C]">
                      {matchingCount} {matchingCount === 1 ? 'Piece' : 'Pieces'}
                    </span>
                  </div>

                  <h2 className="mt-3 font-serif text-3xl font-medium text-[#161513]">
                    {col.name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#59544C]">
                    {col.story}
                  </p>

                  <dl className="mt-6 space-y-2 border-t border-[#EFECE4] pt-4 text-xs">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#8B8478]">Materials</dt>
                      <dd className="text-right font-medium text-[#161513]">{col.materialsFocus}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#8B8478]">Workshop Origin</dt>
                      <dd className="text-right font-mono text-[#59544C]">{col.origin}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => navigate(`/collections/${col.id}`)}
                    className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638]"
                  >
                    <span>Explore {col.name}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
