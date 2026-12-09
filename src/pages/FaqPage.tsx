import React, {useMemo, useState} from 'react';
import {ArrowRight, ChevronDown, Search} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {useStore} from '../context/StoreContext';

type FaqCategory =
  | 'All'
  | 'Ordering & Payment'
  | 'Shipping & Delivery'
  | 'Returns & Warranty'
  | 'Materials & Care'
  | 'Audio & Lighting Specs';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'All'>;
  question: string;
  answer: string;
}

const CATEGORIES: FaqCategory[] = [
  'All',
  'Ordering & Payment',
  'Shipping & Delivery',
  'Returns & Warranty',
  'Materials & Care',
  'Audio & Lighting Specs',
];

export function FaqPage() {
  const {navigate, settings} = useStore();
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('All');
  const [queryText, setQueryText] = useState('');
  const [openId, setOpenId] = useState<string | null>('ship-dispatch');

  const faqs: FaqItem[] = useMemo(
    () => [
      {
        id: 'ord-payment',
        category: 'Ordering & Payment',
        question: 'Which payment methods are accepted at VEYORA checkout?',
        answer:
          'You may settle purchases online via encrypted Stripe card checkout (Visa, Mastercard, American Express) or reserve inventory directly using Studio Invoice / Pay on Delivery, which logs your order immediately in your client portal.',
      },
      {
        id: 'ord-promo',
        category: 'Ordering & Payment',
        question: 'How do studio promo codes and Edition savings work?',
        answer:
          'Valid studio codes such as ATELIER10 or EDITION50 can be applied in your Shopping Bag drawer, on the Bag page, or inside Checkout before payment authorization. Only one promotional code may apply per order.',
      },
      {
        id: 'ord-trade',
        category: 'Ordering & Payment',
        question: 'Do you support architectural trade orders and custom project quantities?',
        answer: `Yes. Interior studios and hospitality architects can contact ${settings.supportEmail} with project schedules or use our Contact Desk to arrange dedicated batch allocations and trade invoicing.`,
      },
      {
        id: 'ship-dispatch',
        category: 'Shipping & Delivery',
        question: 'How long does studio dispatch take?',
        answer:
          'In-stock objects dispatch within 1–2 business days from our Brooklyn workshop via insured courier. Custom alabaster lighting runs and numbered collector crates may require 3–5 business days for acoustic and electrical bench testing.',
      },
      {
        id: 'ship-threshold',
        category: 'Shipping & Delivery',
        question: 'When does complimentary insured shipping apply?',
        answer: `Complimentary Standard Insured Ground shipping applies automatically on orders totaling $${(settings.freeShippingThresholdCents / 100).toFixed(0)} or more before tax. Express Priority Air (1–2 business days) is available globally at checkout.`,
      },
      {
        id: 'ship-tracking',
        category: 'Shipping & Delivery',
        question: 'Where can I track my order after dispatch?',
        answer:
          'Sign into your VEYORA account and open Track Order or Account Orders using your VY-XXXXXX order reference to follow workshop inspection, courier handover, tracking codes, and final delivery.',
      },
      {
        id: 'ret-window',
        category: 'Returns & Warranty',
        question: 'What is your 30-day return & exchange policy?',
        answer:
          'Unused items in original stone-foam or pine-crate protective packaging may be returned or exchanged within 30 calendar days of carrier delivery. Contact our client desk with your order reference for a prepaid insured return label.',
      },
      {
        id: 'ret-warranty',
        category: 'Returns & Warranty',
        question: 'How long is the VEYORA hardware & material warranty?',
        answer:
          'Every acoustic monitor, architectural luminaire, ceramic vessel, textile, and leather piece carries a 2-year warranty covering mechanical defects, electronics, glazing faults, and structural stitching.',
      },
      {
        id: 'ret-service',
        category: 'Returns & Warranty',
        question: 'Are VEYORA audio and lighting products modularly repairable?',
        answer:
          'Yes. Instead of sealing housings with permanent adhesives, our 6061 aluminum enclosures and bronze lamp plinths use precision stainless fasteners so drivers, rotary dimmers, and silk cords can be serviced years after purchase.',
      },
      {
        id: 'mat-brass-leather',
        category: 'Materials & Care',
        question: 'How should I care for unlacquered bronze and Tuscan saddle leather?',
        answer:
          'Both patinated bronze and vegetable-tanned Tuscan hides are intentionally unsealed so they mellow naturally with touch. Dust metal with a dry microfiber cloth and nourish leather once yearly with a sparse neutral beeswax balm.',
      },
      {
        id: 'mat-ceramic-alabaster',
        category: 'Materials & Care',
        question: 'Can Basalt Stoneware go in the dishwasher, and how do I clean alabaster?',
        answer:
          'Our reduction-fired volcanic stoneware features a food-safe vitrified interior suitable for warm water hand washing (recommended to preserve the matte raw rim). For Aragon alabaster shades, wipe gently with a dry cloth only—never use acidic sprays or immerse stone.',
      },
      {
        id: 'mat-merino',
        category: 'Materials & Care',
        question: 'How do I launder the Herringbone Merino & Belgian Flax throw?',
        answer:
          'Air the throw outdoors seasonally. When deeper cleaning is required, spot-clean gently with cold water and pH-neutral wool wash or entrust to an eco-conscious dry cleaner using delicate wool cycles.',
      },
      {
        id: 'tech-voltage',
        category: 'Audio & Lighting Specs',
        question: 'Do acoustic and lighting editions support international voltage?',
        answer:
          'Yes. Both the Audium Monolith 01 Monitor and Alabaster Cantilever Lamp include universal 100–240V AC power modules (50/60Hz) and ship with the matching regional plug for North America, UK, EU, or Japan based on your destination address.',
      },
      {
        id: 'tech-connectivity',
        category: 'Audio & Lighting Specs',
        question: 'What audio inputs does the Audium Monolith 01 support?',
        answer:
          'The Audium Monolith 01 features lossless USB-C DAC input, 3.5mm balanced line-in, Wi-Fi AirPlay 2 / studio streaming, and Bluetooth 5.3 aptX Adaptive, controlled via its machined aluminum rotary attenuator.',
      },
    ],
    [settings.freeShippingThresholdCents, settings.supportEmail],
  );

  const filteredFaqs = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return faqs.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      const textMatch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [faqs, selectedCategory, queryText]);

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 lg:py-16">
      <Breadcrumbs items={[{label: 'Frequently Asked Questions'}]} className="mb-8" />

      <div className="border-b border-[#E2DDD3] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          Client Concierge
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#59544C]">
          Detailed answers covering workshop dispatch windows, international electrical compatibility, material care, returns, and order tracking.
        </p>

        {/* Search & Category Controls */}
        <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B8478]" />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Filter questions (e.g. voltage, leather, returns)..."
              aria-label="Filter frequently asked questions"
              className="h-11 w-full border border-[#CFC8BA] bg-white pl-10 pr-4 text-sm text-[#161513] placeholder:text-[#8B8478] focus:border-[#161513] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`border px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors ${
                    active
                      ? 'border-[#161513] bg-[#161513] text-[#F8F6F2]'
                      : 'border-[#CFC8BA] bg-white text-[#59544C] hover:border-[#161513] hover:text-[#161513]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Accordion List */}
      <div className="mt-8 divide-y divide-[#E2DDD3] border-b border-[#E2DDD3]">
        {filteredFaqs.length === 0 ? (
          <div className="py-16 text-center">
            <p className="font-serif text-2xl text-[#161513]">No matching questions found</p>
            <p className="mt-2 text-sm text-[#59544C]">
              Try clearing your filter or ask our Mercer Street studio concierge directly.
            </p>
            <button
              type="button"
              onClick={() => {
                setQueryText('');
                setSelectedCategory('All');
              }}
              className="mt-5 border border-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#161513]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredFaqs.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="bg-white/60 px-5 sm:px-6">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-5 text-left"
                >
                  <div>
                    <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-[#8B5E34]">
                      {faq.category}
                    </span>
                    <span className="mt-1 block font-serif text-lg font-medium text-[#161513] sm:text-xl">
                      {faq.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#59544C] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="pb-6 pr-8 text-sm leading-relaxed text-[#59544C]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Concierge Footer Strip */}
      <div className="mt-12 grid grid-cols-1 items-center gap-6 border border-[#CFC8BA] bg-[#EFECE4] p-7 sm:grid-cols-12 sm:p-9">
        <div className="sm:col-span-7">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8B5E34]">
            Studio Specialist Desk
          </p>
          <h2 className="mt-2 font-serif text-2xl font-medium text-[#161513]">
            Need bespoke guidance or trade sizing?
          </h2>
          <p className="mt-2 text-sm text-[#59544C]">
            Write to {settings.supportEmail} or visit us at {settings.studioAddress}. Replies typically arrive within one business day.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 sm:col-span-5 sm:justify-end">
          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
          >
            <span>Contact Concierge</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => navigate('/track-order')}
            className="border border-[#161513] bg-white px-5 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:bg-[#F8F6F2]"
          >
            Track Order
          </button>
        </div>
      </div>
    </div>
  );
}
