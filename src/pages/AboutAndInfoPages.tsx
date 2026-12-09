import React, {useEffect, useState} from 'react';
import {ArrowRight, CheckCircle2, ChevronDown, Mail, MapPin, Phone} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {ASSET_CERAMIC, ASSET_HERO, BRAND_FAQS} from '../data/catalogData';

export function AboutPage() {
  const {navigate, settings} = useStore();

  return (
    <div>
      <section className="border-b border-[#E2DDD3] bg-[#EFECE4]">
        <div className="mx-auto max-w-[1380px] px-5 pt-10 sm:px-8">
          <Breadcrumbs items={[{label: 'About VEYORA'}]} />
        </div>
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
              Our Philosophy
            </p>
            <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#161513] sm:text-5xl">
              Built From Honest Matter, Designed to Outlast Seasons
            </h1>
            <p className="mt-6 text-[15px] leading-relaxed text-[#59544C]">
              VEYORA began with a simple frustration: contemporary interiors are filled with disposable plastics and trend-driven furniture designed to look dated within two years. We collaborate directly with acoustic engineers, ceramic kilns, bronze foundries, and Tuscan tanneries to produce quiet architectural essentials.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-[#59544C]">
              Nothing in our catalog uses synthetic veneers, sprayed metallic paints, or hidden planned obsolescence. Solid 6061 aluminum, unlacquered cast bronze, natural Spanish alabaster, and vegetable-tanned saddle hide wear in rather than out.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="bg-[#161513] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
              >
                Explore Editions
              </button>
              <button
                type="button"
                onClick={() => navigate('/collections')}
                className="border border-[#161513] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:bg-[#F8F6F2]"
              >
                Browse Collections
              </button>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="aspect-[16/10] border border-[#D4CEC2]">
              <StudioImage
                src={ASSET_HERO}
                alt="VEYORA Mercer Street Gallery Plinth"
                containerClassName="h-full w-full"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] border border-[#E2DDD3]">
              <StudioImage
                src={ASSET_CERAMIC}
                alt="Volcanic stoneware firing studio"
                containerClassName="h-full w-full"
              />
            </div>
          </div>
          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
              Workshop & Showroom
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#161513]">
              Visit Our Listening Room
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#59544C]">
              Every VEYORA piece is assembled, bench-tested, and inspected prior to dispatch. Private listening and material consultations are available at {settings.studioAddress}.
            </p>
            <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#E2DDD3] pt-6 sm:grid-cols-3">
              <div>
                <p className="font-mono text-sm font-semibold text-[#161513]">Zero Veneers</p>
                <p className="mt-1 text-xs text-[#59544C]">Solid metal, stone, and full-grain hides only.</p>
              </div>
              <div>
                <p className="font-mono text-sm font-semibold text-[#161513]">Small Batches</p>
                <p className="mt-1 text-xs text-[#59544C]">Numbered kiln and foundry runs for lasting quality.</p>
              </div>
              <div>
                <p className="font-mono text-sm font-semibold text-[#161513]">Repairable Hardware</p>
                <p className="mt-1 text-xs text-[#59544C]">Modular acoustic & lighting components built to service.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const {navigate, settings, submitSupportTicket, user} = useStore();
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [orderNumber, setOrderNumber] = useState('');
  const [subject, setSubject] = useState('Order & Dispatch Enquiry');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (user?.displayName) setName((prev) => prev || user.displayName || '');
    if (user?.email) setEmail((prev) => prev || user.email || '');
  }, [user?.displayName, user?.email]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 10) {
      setError('Please enter your name, valid email address, and at least 10 characters in your message.');
      return;
    }
    setSubmitting(true);
    try {
      await submitSupportTicket({name, email, orderNumber, subject, message});
      setSubmitted(true);
      setMessage('');
      setOrderNumber('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send support message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 lg:py-16">
      <Breadcrumbs items={[{label: 'Contact & Support'}]} className="mb-8" />

      <div className="border-b border-[#E2DDD3] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          Client Concierge
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
          Contact & Support
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-[#59544C]">
          Questions about dispatch status, regional voltage plugs, trade pricing, or custom editions? Our New York studio team responds within one business day.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Form */}
        <div className="lg:col-span-7">
          <div className="border border-[#E2DDD3] bg-white p-6 sm:p-8">
            {submitted ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#1E4638]" />
                <h2 className="mt-4 font-serif text-2xl font-medium text-[#161513]">
                  Concierge Ticket Received
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#59544C]">
                  Your request has been logged with our client care desk. A studio specialist will reply to {email}.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-6 border border-[#161513] px-6 py-2.5 text-xs uppercase tracking-[0.12em] text-[#161513]"
                >
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="font-serif text-2xl font-medium text-[#161513]">Send a Message</h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#59544C]">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#59544C]">Email Address</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#59544C]">Topic</label>
                    <select
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1.5 h-11 w-full border border-[#CFC8BA] bg-white px-3 text-sm focus:border-[#161513] focus:outline-none"
                    >
                      <option>Order & Dispatch Enquiry</option>
                      <option>Returns & Exchange Request</option>
                      <option>Product Care & Specifications</option>
                      <option>Architecture & Trade Orders</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#59544C]">
                      Order Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={orderNumber}
                      onChange={(e) => setOrderNumber(e.target.value)}
                      placeholder="VY-104200"
                      className="mt-1.5 h-11 w-full border border-[#CFC8BA] px-3 font-mono text-sm focus:border-[#161513] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#59544C]">Message</label>
                  <textarea
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share how our studio team can assist..."
                    className="mt-1.5 w-full border border-[#CFC8BA] p-3 text-sm focus:border-[#161513] focus:outline-none"
                  />
                </div>

                {error && <p className="text-xs text-[#B91C1C]">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="bg-[#161513] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638] disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Submit Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Direct Info & Quick FAQ */}
        <div className="space-y-8 lg:col-span-5">
          <div className="border border-[#E2DDD3] bg-[#EFECE4] p-6 space-y-4 text-sm">
            <h3 className="font-serif text-xl font-medium text-[#161513]">Direct Studio Desk</h3>
            <div className="flex items-start gap-3 text-[#59544C]">
              <Mail className="mt-0.5 h-4 w-4 text-[#8B5E34]" />
              <span>{settings.supportEmail}</span>
            </div>
            <div className="flex items-start gap-3 text-[#59544C]">
              <Phone className="mt-0.5 h-4 w-4 text-[#8B5E34]" />
              <span className="font-mono text-xs">{settings.supportPhone}</span>
            </div>
            <div className="flex items-start gap-3 text-[#59544C]">
              <MapPin className="mt-0.5 h-4 w-4 text-[#8B5E34]" />
              <span>{settings.studioAddress}</span>
            </div>
          </div>

          <div className="border border-[#E2DDD3] bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-xl font-medium text-[#161513]">
                Common Questions
              </h3>
              <button
                type="button"
                onClick={() => navigate('/faq')}
                className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[#8B5E34] hover:text-[#161513]"
              >
                <span>All FAQs</span>
                <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="mt-4 divide-y divide-[#E2DDD3]">
              {BRAND_FAQS.map((faq, idx) => (
                <div key={faq.question}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="flex w-full items-center justify-between py-3.5 text-left text-xs font-semibold text-[#161513]"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="pb-4 text-xs leading-relaxed text-[#59544C]">{faq.answer}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PolicyPageProps {
  type: 'shipping' | 'returns' | 'privacy' | 'terms';
}

export function PolicyPage({type}: PolicyPageProps) {
  const {navigate, settings} = useStore();

  const meta = {
    shipping: {
      title: 'Shipping & Global Dispatch Policy',
      eyebrow: 'Logistics & Fulfillment',
    },
    returns: {
      title: '30-Day Returns & Hardware Warranty',
      eyebrow: 'Client Care Guarantees',
    },
    privacy: {
      title: 'Privacy & Data Stewardship Policy',
      eyebrow: 'Legal Documentation',
    },
    terms: {
      title: 'Terms of Sale & Natural Material Notice',
      eyebrow: 'Legal Documentation',
    },
  }[type];

  const siblingLinks: Array<{type: PolicyPageProps['type']; label: string; to: string}> = [
    {type: 'shipping', label: 'Shipping Policy', to: '/shipping-policy'},
    {type: 'returns', label: 'Returns Policy', to: '/returns-policy'},
    {type: 'privacy', label: 'Privacy Policy', to: '/privacy-policy'},
    {type: 'terms', label: 'Terms of Sale', to: '/terms'},
  ];

  return (
    <div className="mx-auto max-w-[960px] px-5 py-12 sm:px-8 lg:py-16">
      <Breadcrumbs items={[{label: meta.title}]} className="mb-8" />

      <div className="border-b border-[#E2DDD3] pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          {meta.eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513]">
          {meta.title}
        </h1>
      </div>

      {/* Sibling Policy Switcher */}
      <div className="mt-6 flex flex-wrap gap-2">
        {siblingLinks.map((link) => {
          const active = link.type === type;
          return (
            <button
              key={link.to}
              type="button"
              onClick={() => navigate(link.to)}
              className={`border px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors ${
                active
                  ? 'border-[#161513] bg-[#161513] text-[#F8F6F2]'
                  : 'border-[#CFC8BA] bg-white text-[#59544C] hover:border-[#161513] hover:text-[#161513]'
              }`}
            >
              {link.label}
            </button>
          );
        })}
      </div>

      {/* Policy Sections */}
      <div className="mt-8 space-y-8 border border-[#E2DDD3] bg-white p-7 text-sm leading-relaxed text-[#59544C] sm:p-10">
        {type === 'shipping' && (
          <>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                1. Dispatch Timelines & Bench Testing
              </h2>
              <p className="mt-2">
                All in-stock VEYORA objects dispatch within 1–2 business days from our Brooklyn fulfillment workshop via insured carrier. Acoustic monitors and solid alabaster luminaires undergo individual output and thermal bench checks prior to sealing in custom stone-foam or pine-crate packaging.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                2. Complimentary Insured Threshold & Rates
              </h2>
              <p className="mt-2">
                Complimentary Standard Insured Ground shipping (3–5 business days) applies automatically on orders totaling ${(settings.freeShippingThresholdCents / 100).toFixed(0)} or more. Standard orders under the threshold ship for ${(settings.standardShippingCents / 100).toFixed(0)}, and Express Priority Air (1–2 business days) is available for ${(settings.expressShippingCents / 100).toFixed(0)}.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                3. Transit Insurance & Tracking
              </h2>
              <p className="mt-2">
                Every parcel is insured at full retail value until signed reception. You can monitor courier handover and scan checkpoints anytime via our Track Order portal using your VY-XXXXXX reference.
              </p>
            </section>
          </>
        )}

        {type === 'returns' && (
          <>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                1. 30-Day Home Trial & Returns
              </h2>
              <p className="mt-2">
                Unused VEYORA pieces in original stone-foam, canvas dust bags, or pine crating may be returned or exchanged within 30 calendar days of carrier delivery. Original accessories, regional power adapters, and documentation must accompany the piece.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                2. Initiating a Return Authorization
              </h2>
              <p className="mt-2">
                Email {settings.supportEmail} or submit a Concierge Ticket on our Contact page with your VY-XXXXXX order number. Our team issues a prepaid insured return courier label within one business day. Approved refunds return to your original payment method within 3–5 business days of workshop inspection.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                3. 2-Year Repairable Hardware Warranty
              </h2>
              <p className="mt-2">
                Every acoustic driver, rotary dimmer, bronze frame, stoneware vessel, and stitched leather carryall is covered for 24 months against material or workmanship defects. Serviceable parts remain stocked at our Mercer Street and Brooklyn repair benches beyond the warranty window.
              </p>
            </section>
          </>
        )}

        {type === 'privacy' && (
          <>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                1. Data We Collect & Why
              </h2>
              <p className="mt-2">
                VEYORA collects only the personal information necessary to authenticate your Google client session, fulfill your purchases, coordinate insured courier delivery, manage your saved address book, and send opted-in Studio Dispatches.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                2. Payment Security & Zero Card Storage
              </h2>
              <p className="mt-2">
                All card payments are routed through server-verified Stripe Checkout sessions. VEYORA never collects, logs, or stores credit card numbers, CVVs, or banking secrets in browser storage or Firestore documents.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                3. Account & Data Deletion Requests
              </h2>
              <p className="mt-2">
                You may update or remove saved shipping addresses directly inside My Account, or contact {settings.supportEmail} at any time to request removal from Studio Dispatches or permanent client data erasure.
              </p>
            </section>
          </>
        )}

        {type === 'terms' && (
          <>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                1. Edition Pricing & Availability
              </h2>
              <p className="mt-2">
                Because VEYORA produces small-batch kiln firings, carved stone luminaires, and numbered aluminum acoustic runs, stock quantities reflect live workshop inventory. Studio promo codes apply only under stated minimum order thresholds prior to payment completion.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                2. Authentic Natural Material Variations
              </h2>
              <p className="mt-2">
                Subtle mineral veining in Spanish Aragon alabaster, firing tone shifts in reduction-fired basalt clay, and organic grain markings in Tuscan vegetable-tanned leather are inherent signatures of unsealed authentic matter and are not classified as defects.
              </p>
            </section>
            <section>
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                3. Intellectual Property & Concierge Jurisdiction
              </h2>
              <p className="mt-2">
                All industrial designs, photography, and VEYORA marks remain the exclusive property of VEYORA LLC ({settings.studioAddress}). For trade agreements or inquiries, write to {settings.supportEmail}.
              </p>
            </section>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DDD3] pt-6 text-xs">
          <span>Questions about this policy?</span>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => navigate('/faq')}
              className="font-medium text-[#161513] underline underline-offset-4 hover:text-[#8B5E34]"
            >
              Browse FAQs
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-1 font-medium text-[#161513] underline underline-offset-4 hover:text-[#8B5E34]"
            >
              <span>Contact Concierge</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
