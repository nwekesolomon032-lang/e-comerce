import React, {useState} from 'react';
import {ArrowRight, Check} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {BrandMark} from './BrandMark';

export function Footer() {
  const {navigate, settings, subscribeNewsletter} = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ok: boolean; text: string} | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      await subscribeNewsletter(email);
      setEmail('');
      setFeedback({ok: true, text: 'Subscribed to VEYORA dispatches.'});
    } catch (err) {
      setFeedback({
        ok: false,
        text: err instanceof Error ? err.message : 'Unable to subscribe.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-[#E2DDD3] bg-[#161513] text-[#F8F6F2]">
      <div className="mx-auto max-w-[1380px] px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-left focus:outline-none"
            >
              <BrandMark tone="light" brandName={settings.brandName || 'VEYORA'} />
            </button>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#AFA99E]">
              Architectural home objects, precision audio hardware, turned alabaster lighting, and Tuscan saddle carry goods made to age gracefully.
            </p>
            <p className="mt-5 text-xs text-[#8B8478]">{settings.studioAddress}</p>
          </div>

          {/* Navigation Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-4">
            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8B8478]">
                Catalog
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#DED8CC]">
                <li>
                  <button type="button" onClick={() => navigate('/shop')} className="hover:text-white">
                    Shop All
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/collections')} className="hover:text-white">
                    Collections
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/new-arrivals')} className="hover:text-white">
                    New Arrivals
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/best-sellers')} className="hover:text-white">
                    Best Sellers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/search')} className="hover:text-white">
                    Search Catalog
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8B8478]">
                Client Care
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#DED8CC]">
                <li>
                  <button type="button" onClick={() => navigate('/account')} className="hover:text-white">
                    My Account
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/wishlist')} className="hover:text-white">
                    Wishlist
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/cart')} className="hover:text-white">
                    Shopping Bag
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/track-order')} className="hover:text-white">
                    Track Order
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/faq')} className="hover:text-white">
                    FAQ
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/contact')} className="hover:text-white">
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8B8478]">
                Studio & Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#DED8CC]">
                <li>
                  <button type="button" onClick={() => navigate('/about')} className="hover:text-white">
                    About VEYORA
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/shipping-policy')} className="hover:text-white">
                    Shipping Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/returns-policy')} className="hover:text-white">
                    Returns Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/privacy-policy')} className="hover:text-white">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/terms')} className="hover:text-white">
                    Terms of Sale
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/admin')} className="hover:text-white">
                    Store Admin
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8B8478]">
              Studio Dispatches
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#AFA99E]">
              Receive early notices when new ceramic firings, alabaster lamps, and acoustic editions arrive.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="h-11 min-w-0 flex-1 border border-[#3B3832] bg-[#22201D] px-3.5 text-sm text-[#F8F6F2] placeholder:text-[#8B8478] focus:border-[#AFA99E] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 bg-[#F8F6F2] px-4 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] transition-colors hover:bg-[#EFECE4] disabled:opacity-60"
              >
                <span>{submitting ? 'Saving' : 'Join'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
            {feedback && (
              <p
                className={`mt-2.5 flex items-center gap-1.5 text-xs ${
                  feedback.ok ? 'text-[#8EC8AF]' : 'text-[#F59E0B]'
                }`}
              >
                {feedback.ok && <Check className="h-3.5 w-3.5" />}
                <span>{feedback.text}</span>
              </p>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-[#2D2A26] pt-8 text-xs text-[#8B8478] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} VEYORA LLC. All rights reserved.</p>
          <p>Insured Global Dispatch · 30-Day Returns · {settings.supportEmail}</p>
        </div>
      </div>
    </footer>
  );
}
