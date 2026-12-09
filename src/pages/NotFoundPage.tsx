import React from 'react';
import {ArrowRight} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {useStore} from '../context/StoreContext';

export function NotFoundPage() {
  const {navigate, currentPath} = useStore();
  const cleanPath = currentPath.split('?')[0];

  return (
    <div className="mx-auto max-w-[1000px] px-5 py-16 sm:px-8 lg:py-24">
      <Breadcrumbs items={[{label: '404 Not Found'}]} className="mb-10" />

      <div className="border border-[#CFC8BA] bg-white p-8 sm:p-14">
        <p className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#8B5E34]">
          Error 404
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
          This Space Is Unmapped
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#59544C]">
          The page <span className="font-mono text-[#161513]">{cleanPath}</span> could not be found inside the VEYORA storefront. Explore our curated collections or search all objects below.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638]"
          >
            <span>Return Home</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="border border-[#161513] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:bg-[#EFECE4]"
          >
            Shop All Editions
          </button>
          <button
            type="button"
            onClick={() => navigate('/collections')}
            className="border border-[#CFC8BA] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#59544C] hover:text-[#161513]"
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => navigate('/search')}
            className="border border-[#CFC8BA] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#59544C] hover:text-[#161513]"
          >
            Search Catalog
          </button>
        </div>
      </div>
    </div>
  );
}
