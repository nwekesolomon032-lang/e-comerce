import React from 'react';
import {ArrowRight, ShieldCheck, Star, Truck, RotateCcw, MessageSquare} from 'lucide-react';
import {motion} from 'motion/react';
import {ProductCard} from '../components/ProductCard';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {STORE_COLLECTIONS} from '../data/catalogData';

const VALUE_PROPOSITION_PILLARS = [
  {
    index: '01',
    title: 'Unsealed Honest Matter',
    detail:
      'CNC-milled 6061 aluminum, carved Spanish alabaster, reduction-fired stoneware, and vegetable-tanned Tuscan hides.',
  },
  {
    index: '02',
    title: 'Small-Batch Foundry Runs',
    detail:
      'Produced alongside specialized European & North American workshops in numbered releases rather than seasonal overstock.',
  },
  {
    index: '03',
    title: 'Universal Technical Precision',
    detail:
      'Multi-region 100–240V lighting and wireless near-field acoustics bench-tested prior to insured courier dispatch.',
  },
  {
    index: '04',
    title: 'Built to Gain Patina',
    detail:
      'Natural brass, raw clay, and full-grain leather designed to age gracefully over decades of everyday architectural use.',
  },
];

export function HomePage() {
  const {navigate, settings, products, publishedReviews} = useStore();

  const featuredProducts = products
    .filter((p) => p.bestSeller || p.newArrival)
    .slice(0, 6);

  return (
    <div>
      {/* 1. Split Editorial Storefront Hero */}
      <section className="border-b border-[#E2DDD3] bg-[#F8F6F2]">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between px-5 py-12 sm:px-8 lg:col-span-5 lg:py-20 lg:pr-12">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
                {settings.heroEyebrow}
              </p>
              <motion.h1
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                transition={{duration: 0.55}}
                className="mt-5 font-serif text-[clamp(2.5rem,4.4vw,4.25rem)] font-medium leading-[1.03] text-[#161513]"
              >
                {settings.heroHeadline}
              </motion.h1>
              <p className="mt-6 max-w-md text-[15px] leading-relaxed text-[#59544C]">
                {settings.heroSubtitle}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="inline-flex items-center gap-2.5 bg-[#161513] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638]"
                >
                  <span>{settings.heroCtaLabel || 'Explore the Collection'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/collections')}
                  className="inline-flex items-center gap-2 border border-[#CFC8BA] bg-transparent px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] transition-colors hover:border-[#161513]"
                >
                  <span>View Editions</span>
                </button>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-3 gap-4 border-t border-[#E2DDD3] pt-6">
              <div>
                <p className="font-mono text-xs font-medium tabular-nums text-[#161513]">06</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-[#59544C]">
                  Material Disciplines
                </p>
              </div>
              <div>
                <p className="font-mono text-xs font-medium tabular-nums text-[#161513]">1–2 Days</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-[#59544C]">
                  Studio Dispatch
                </p>
              </div>
              <div>
                <p className="font-mono text-xs font-medium tabular-nums text-[#161513]">30 Days</p>
                <p className="mt-0.5 text-[11px] uppercase tracking-[0.12em] text-[#59544C]">
                  Insured Returns
                </p>
              </div>
            </div>
          </div>

          <div className="relative min-h-[360px] border-t border-[#E2DDD3] lg:col-span-7 lg:min-h-[620px] lg:border-l lg:border-t-0">
            <StudioImage
              src={settings.heroImageUrl}
              alt="VEYORA travertine plinth featuring brushed acoustic monitor, stoneware carafe, and leather folio"
              loading="eager"
              containerClassName="h-full w-full"
            />
          </div>
        </div>
      </section>

      {/* 2. Brand Value Proposition Band */}
      <section className="border-b border-[#E2DDD3] bg-[#FFFFFF]">
        <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 lg:py-14">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPOSITION_PILLARS.map((pillar) => (
              <div
                key={pillar.index}
                className="flex flex-col justify-between border-l border-[#E2DDD3] pl-5"
              >
                <div>
                  <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#8B5E34]">
                    {pillar.index}
                  </span>
                  <h2 className="mt-2 font-serif text-xl font-medium text-[#161513]">
                    {pillar.title}
                  </h2>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#59544C]">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Best-Selling & Edition Objects */}
      <section className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-4 border-b border-[#E2DDD3] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#59544C]">
              Curated Selection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#161513] sm:text-4xl">
              Signature Studio Editions
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] transition-colors hover:text-[#8B5E34]"
          >
            <span>Shop Full Catalog</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Material Collections Grid */}
      <section className="border-y border-[#E2DDD3] bg-[#EFECE4]">
        <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#59544C]">
                By Material & Craft
              </p>
              <h2 className="mt-2 font-serif text-3xl font-medium text-[#161513] sm:text-4xl">
                Explore Collections
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:text-[#8B5E34]"
            >
              <span>All Collections</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {STORE_COLLECTIONS.slice(0, 6).map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => navigate(`/shop?collection=${encodeURIComponent(col.name)}`)}
                className="group flex flex-col border border-[#D4CEC2] bg-[#F8F6F2] text-left transition-colors hover:border-[#161513]"
              >
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-[#E2DDD3]">
                  <StudioImage
                    src={col.image}
                    alt={col.name}
                    containerClassName="h-full w-full"
                    className="transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#8B5E34]">
                      {col.itemLabel}
                    </span>
                    <h3 className="mt-1.5 font-serif text-2xl font-medium text-[#161513]">
                      {col.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#59544C]">
                      {col.subtitle}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#161513]">
                    <span>Browse</span>
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Atelier Story, Guarantees & Promotional Editorial Strip */}
      <section className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
              {settings.promoEyebrow}
            </p>
            <h2 className="mt-3 font-serif text-3xl font-medium leading-tight text-[#161513] sm:text-5xl">
              {settings.promoHeadline}
            </h2>
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#59544C]">
              {settings.promoBody}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="border border-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] transition-colors hover:bg-[#161513] hover:text-[#F8F6F2]"
              >
                Read Studio Story
              </button>
              <button
                type="button"
                onClick={() => navigate('/new-arrivals')}
                className="bg-[#1E4638] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#161513]"
              >
                Shop New Arrivals
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
            <div className="border border-[#E2DDD3] bg-white p-6">
              <Truck className="h-5 w-5 text-[#8B5E34]" />
              <h3 className="mt-4 font-serif text-xl font-medium text-[#161513]">
                Insured Global Dispatch
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#59544C]">
                Complimentary courier delivery on orders above $350, packed in custom protective timber or pulp crating.
              </p>
            </div>
            <div className="border border-[#E2DDD3] bg-white p-6">
              <RotateCcw className="h-5 w-5 text-[#8B5E34]" />
              <h3 className="mt-4 font-serif text-xl font-medium text-[#161513]">
                30-Day Home Trial
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#59544C]">
                Live with your lighting or acoustic object. Return unused items in original packaging within 30 days.
              </p>
            </div>
            <div className="border border-[#E2DDD3] bg-white p-6">
              <ShieldCheck className="h-5 w-5 text-[#8B5E34]" />
              <h3 className="mt-4 font-serif text-xl font-medium text-[#161513]">
                Verified Payment Security
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#59544C]">
                Encrypted checkout with server-verified payment confirmation and instant itemized order tracking.
              </p>
            </div>
            <div className="border border-[#E2DDD3] bg-white p-6">
              <MessageSquare className="h-5 w-5 text-[#8B5E34]" />
              <h3 className="mt-4 font-serif text-xl font-medium text-[#161513]">
                Direct Studio Concierge
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#59544C]">
                Material advice, voltage specifications, and interior trade inquiries answered directly by our workshop.
              </p>
            </div>
          </div>
        </div>

        {/* Authentic Client Reviews Strip (Firestore-backed only; zero fabricated quotes) */}
        {publishedReviews.length > 0 && (
          <div className="mt-20 border-t border-[#E2DDD3] pt-14">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#59544C]">
                  Client Notes
                </p>
                <h2 className="mt-2 font-serif text-3xl font-medium text-[#161513]">
                  Verified Owner Reviews
                </h2>
              </div>
            </div>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
              {publishedReviews.slice(0, 3).map((rev) => (
                <div key={rev.id} className="border border-[#E2DDD3] bg-white p-6">
                  <div className="flex items-center gap-1 text-[#8B5E34]">
                    {Array.from({length: 5}).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating ? 'fill-[#8B5E34] text-[#8B5E34]' : 'text-[#DED8CC]'
                        }`}
                      />
                    ))}
                  </div>
                  <h3 className="mt-3 text-sm font-semibold text-[#161513]">{rev.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#59544C]">{rev.comment}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#EFECE4] pt-3 text-[11px] text-[#8B8478]">
                    <span>{rev.authorName}</span>
                    <span>{rev.verifiedPurchase ? 'Verified Owner' : rev.productTitle}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
