import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Heart,
  Maximize2,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
  X,
} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {PopupBlockedRecovery} from '../components/PopupBlockedRecovery';
import {ProductCard} from '../components/ProductCard';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {STORE_COLLECTIONS} from '../data/catalogData';
import {formatMoneyExact, formatTimestamp} from '../utils/currency';

interface ProductDetailPageProps {
  slug: string;
}

export function ProductDetailPage({slug}: ProductDetailPageProps) {
  const {
    currentPath,
    products,
    navigate,
    addToCart,
    wishlistIds,
    toggleWishlist,
    trackRecentlyViewed,
    recentlyViewedIds,
    publishedReviews,
    submitProductReview,
    user,
    popupBlockedNotice,
    signInWithGoogle,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug),
    [products, slug],
  );

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<'materials' | 'dimensions' | 'shipping'>('materials');

  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');
  const [revSubmitting, setRevSubmitting] = useState(false);
  const [revError, setRevError] = useState('');

  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setSelectedVariantId(product.variants[0]?.id || '');
    setQuantity(1);
    trackRecentlyViewed(product.id);
  }, [product?.id]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomOpen]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1000px] px-5 py-20 text-center">
        <p className="font-serif text-3xl text-[#161513]">Object not found</p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-6 bg-[#161513] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#F8F6F2]"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const maxStock = activeVariant?.stock ?? product.totalStock;
  const inStock = maxStock > 0;
  const isWishlisted = wishlistIds.includes(product.id);

  const productReviews = publishedReviews.filter((r) => r.productId === product.id);
  const averageRating =
    productReviews.length > 0
      ? productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
      : null;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.collection === product.collection))
    .slice(0, 3);

  const recentlyViewedProducts = recentlyViewedIds
    .filter((id) => id !== product.id)
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 3);

  const handleBuyNow = () => {
    if (!inStock) return;
    addToCart(product, activeVariant?.id, quantity, false);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRevError('');
    if (revTitle.trim().length < 2 || revComment.trim().length < 10) {
      setRevError('Please enter a brief headline and at least 10 characters of feedback.');
      return;
    }
    setRevSubmitting(true);
    try {
      await submitProductReview({
        productId: product.id,
        productTitle: product.title,
        rating: revRating,
        title: revTitle,
        comment: revComment,
      });
      setRevTitle('');
      setRevComment('');
      setRevRating(5);
    } catch (err) {
      setRevError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setRevSubmitting(false);
    }
  };

  const collectionSlug =
    STORE_COLLECTIONS.find((c) => c.name === product.collection)?.id || 'atelier-editions';

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-8 lg:py-14">
      {/* Breadcrumb */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#E2DDD3] pb-4">
        <Breadcrumbs
          items={[
            {label: 'Shop', to: '/shop'},
            {label: product.collection, to: `/collections/${collectionSlug}`},
            {label: product.title},
          ]}
        />
        <div className="flex items-center gap-4 text-xs text-[#59544C]">
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="inline-flex items-center gap-1.5 hover:text-[#161513]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Catalog</span>
          </button>
          <span className="font-mono uppercase tracking-[0.12em]">{product.sku}</span>
        </div>
      </div>

      {/* Main Split Product Layout (Sticky Gallery Left + Contiguous Purchase Module Right) */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left Gallery */}
        <div className="lg:col-span-7">
          <div className="lg:sticky lg:top-24">
            <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E2DDD3] bg-[#EFECE4]">
              <StudioImage
                src={product.images[activeImageIdx] || product.images[0] || ''}
                alt={`${product.title} studio photograph`}
                loading="eager"
                containerClassName="h-full w-full"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label="Inspect full-resolution image"
                className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 border border-[#CFC8BA] bg-[#F8F6F2]/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#161513] hover:bg-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Inspect</span>
              </button>
            </div>

            {product.images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={`${imgUrl}-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-[4/3] overflow-hidden border transition-colors ${
                      activeImageIdx === idx
                        ? 'border-[#161513] ring-1 ring-[#161513]'
                        : 'border-[#E2DDD3] opacity-75 hover:opacity-100'
                    }`}
                  >
                    <StudioImage
                      src={imgUrl}
                      alt={`${product.title} angle ${idx + 1}`}
                      containerClassName="h-full w-full"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8B5E34]">
                {product.collection} · {product.category}
              </span>
              {averageRating !== null && (
                <div className="flex items-center gap-1 text-xs text-[#161513]">
                  <Star className="h-3.5 w-3.5 fill-[#8B5E34] text-[#8B5E34]" />
                  <span className="font-mono tabular-nums">{averageRating.toFixed(1)}</span>
                  <span className="text-[#59544C]">({productReviews.length})</span>
                </div>
              )}
            </div>

            <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-[#161513]">
              {product.title}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-mono text-2xl font-medium tabular-nums text-[#161513]">
                {formatMoneyExact(product.priceCents)}
              </span>
              {product.compareAtCents > product.priceCents && (
                <span className="font-mono text-base tabular-nums text-[#8B8478] line-through">
                  {formatMoneyExact(product.compareAtCents)}
                </span>
              )}
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-[#59544C]">
              {product.description}
            </p>

            {/* Variant Selector */}
            {product.variants.length > 0 && (
              <div className="mt-7 border-t border-[#E2DDD3] pt-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium uppercase tracking-[0.12em] text-[#59544C]">
                    Finish & Edition
                  </span>
                  <span className="font-medium text-[#161513]">{activeVariant?.name}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex items-center gap-2 border px-3.5 py-2 text-xs transition-colors ${
                          selected
                            ? 'border-[#161513] bg-white font-semibold text-[#161513]'
                            : 'border-[#CFC8BA] bg-transparent text-[#59544C] hover:border-[#161513]'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-[#CFC8BA]"
                          style={{backgroundColor: variant.colorHex || '#8B5E34'}}
                        />
                        <span>{variant.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Availability & Quantity */}
            <div className="mt-6 flex items-center justify-between">
              <div className="inline-flex items-center border border-[#CFC8BA] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-11 w-11 items-center justify-center text-[#161513] hover:bg-[#EFECE4]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-12 text-center font-mono text-sm tabular-nums text-[#161513]">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, maxStock), q + 1))}
                  aria-label="Increase quantity"
                  className="flex h-11 w-11 items-center justify-center text-[#161513] hover:bg-[#EFECE4]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <span
                className={`font-mono text-xs tabular-nums ${
                  inStock ? 'text-[#1E4638]' : 'text-[#B91C1C]'
                }`}
              >
                {inStock ? `${maxStock} in studio stock` : 'Currently Sold Out'}
              </span>
            </div>

            {/* Primary Purchase CTAs */}
            <div className="mt-5 space-y-3">
              <div className="flex gap-3">
                <button
                  type="button"
                  disabled={!inStock}
                  onClick={() => addToCart(product, activeVariant?.id, quantity, true)}
                  className="flex-1 bg-[#161513] py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638] disabled:cursor-not-allowed disabled:bg-[#8B8478]"
                >
                  {inStock ? 'Add to Shopping Bag' : 'Sold Out'}
                </button>
                <button
                  type="button"
                  onClick={() => void toggleWishlist(product.id)}
                  aria-label="Toggle wishlist"
                  className="flex h-[50px] w-[50px] items-center justify-center border border-[#CFC8BA] bg-white text-[#161513] hover:border-[#161513]"
                >
                  <Heart
                    className={`h-4 w-4 ${isWishlisted ? 'fill-[#8B5E34] text-[#8B5E34]' : ''}`}
                  />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={handleBuyNow}
                className="w-full border border-[#161513] bg-transparent py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] transition-colors hover:bg-[#EFECE4] disabled:opacity-50"
              >
                Buy Now — Express Checkout
              </button>
            </div>

            {/* Trust Micro-Summary */}
            <div className="mt-6 grid grid-cols-2 gap-3 border border-[#E2DDD3] bg-[#EFECE4] p-4 text-xs text-[#59544C]">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-[#1E4638]" />
                <span>Free insured shipping over $350</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#1E4638]" />
                <span>30-day atelier return window</span>
              </div>
            </div>

            {/* Expandable Specification Accordions */}
            <div className="mt-7 divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion('materials')}
                  className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]"
                >
                  <span>Materials & Construction</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      openAccordion === 'materials' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'materials' && (
                  <p className="pb-4 text-sm leading-relaxed text-[#59544C]">
                    {product.materials}
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion('dimensions')}
                  className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]"
                >
                  <span>Dimensions & Technical Specs</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      openAccordion === 'dimensions' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'dimensions' && (
                  <p className="pb-4 font-mono text-xs leading-relaxed text-[#59544C]">
                    {product.dimensions}
                  </p>
                )}
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setOpenAccordion('shipping')}
                  className="flex w-full items-center justify-between py-4 text-left text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]"
                >
                  <span>Dispatch & Returns</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      openAccordion === 'shipping' ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openAccordion === 'shipping' && (
                  <p className="pb-4 text-sm leading-relaxed text-[#59544C]">
                    Dispatches within 1–2 business days from Brooklyn, NY with end-to-end carrier insurance. Returns accepted within 30 days in unused condition.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews & Submission Section */}
      <section className="mt-20 border-t border-[#E2DDD3] pt-14">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#8B5E34]">
              Client Impressions
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[#161513]">
              Verified Reviews
            </h2>
            <p className="mt-2 text-sm text-[#59544C]">
              {productReviews.length === 0
                ? 'No reviews yet for this object. Own this piece? Share your real workshop experience.'
                : `${productReviews.length} published review${productReviews.length > 1 ? 's' : ''} averaging ${averageRating?.toFixed(1)} out of 5.`}
            </p>

            {/* Write a Review Form */}
            <div className="mt-6 border border-[#E2DDD3] bg-white p-6">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#161513]">
                Submit a Product Review
              </h3>
              {!user ? (
                <div className="mt-4">
                  <p className="text-xs text-[#59544C]">
                    Sign in with Google to verify authorship and publish a review.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      void signInWithGoogle({redirectTo: currentPath}).catch(() => {});
                    }}
                    className="mt-4 bg-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638]"
                  >
                    Sign In to Review
                  </button>
                  {popupBlockedNotice && (
                    <PopupBlockedRecovery
                      authOptions={{redirectTo: currentPath}}
                      compact
                      className="mt-4"
                    />
                  )}
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs text-[#59544C]">Rating</label>
                    <div className="mt-1.5 flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRevRating(star)}
                          className="p-1"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= revRating
                                ? 'fill-[#8B5E34] text-[#8B5E34]'
                                : 'text-[#DED8CC]'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#59544C]">Headline</label>
                    <input
                      type="text"
                      required
                      value={revTitle}
                      onChange={(e) => setRevTitle(e.target.value)}
                      placeholder="Summarize your impression"
                      className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#59544C]">Review</label>
                    <textarea
                      required
                      rows={3}
                      value={revComment}
                      onChange={(e) => setRevComment(e.target.value)}
                      placeholder="Share notes on finish, build quality, or daily use..."
                      className="mt-1 w-full border border-[#CFC8BA] p-3 text-sm focus:border-[#161513] focus:outline-none"
                    />
                  </div>

                  {revError && <p className="text-xs text-[#B91C1C]">{revError}</p>}

                  <button
                    type="submit"
                    disabled={revSubmitting}
                    className="bg-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638] disabled:opacity-60"
                  >
                    {revSubmitting ? 'Publishing...' : 'Publish Review'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {productReviews.length === 0 ? (
              <div className="border border-dashed border-[#CFC8BA] p-10 text-center text-sm text-[#59544C]">
                Reviews posted by customers appear immediately here for this piece.
              </div>
            ) : (
              productReviews.map((rev) => (
                <article key={rev.id} className="border border-[#E2DDD3] bg-white p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({length: 5}).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < rev.rating ? 'fill-[#8B5E34] text-[#8B5E34]' : 'text-[#DED8CC]'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-[11px] text-[#8B8478]">
                      {formatTimestamp(rev.createdAt)}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#161513]">{rev.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#59544C]">{rev.comment}</p>
                  <p className="mt-4 text-xs text-[#8B8478]">
                    {rev.authorName}
                    {rev.verifiedPurchase ? ' · Verified Purchaser' : ''}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related & Recently Viewed */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[#E2DDD3] pt-14">
          <h2 className="font-serif text-3xl font-medium text-[#161513]">Complementary Pieces</h2>
          <div className="mt-8 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {recentlyViewedProducts.length > 0 && (
        <section className="mt-16 border-t border-[#E2DDD3] pt-12">
          <h2 className="font-serif text-2xl font-medium text-[#161513]">Recently Viewed</h2>
          <div className="mt-6 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {recentlyViewedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Image Inspection Modal */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6"
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            aria-label="Close image inspection"
            className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center border border-white/30 text-white hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="max-h-[88vh] max-w-5xl" onClick={(e) => e.stopPropagation()}>
            <StudioImage
              src={product.images[activeImageIdx] || product.images[0] || ''}
              alt={product.title}
              containerClassName="max-h-[85vh] w-auto"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
