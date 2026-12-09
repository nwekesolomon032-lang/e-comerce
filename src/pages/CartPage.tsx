import React, {useState} from 'react';
import {ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {formatMoneyExact} from '../utils/currency';

export function CartPage() {
  const {
    cartItems,
    cartSubtotalCents,
    discountCents,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    updateCartQty,
    removeFromCart,
    settings,
    navigate,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ok: boolean; message: string} | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  const estimatedShipping =
    cartSubtotalCents === 0 || cartSubtotalCents >= settings.freeShippingThresholdCents
      ? 0
      : settings.standardShippingCents;
  const totalCents = Math.max(0, cartSubtotalCents - discountCents + estimatedShipping);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckingCoupon(true);
    const res = await applyCouponCode(couponInput);
    setCouponFeedback(res);
    if (res.ok) setCouponInput('');
    setCheckingCoupon(false);
  };

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-[900px] px-5 py-24 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-[#CFC8BA]" />
        <h1 className="mt-5 font-serif text-4xl font-medium text-[#161513]">
          Your Shopping Bag is Empty
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#59544C]">
          Discover brushed acoustic hardware, Tuscan leather carryalls, alabaster lamps, and hand-thrown stoneware.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="mt-8 bg-[#161513] px-8 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-8 lg:py-14">
      <Breadcrumbs items={[{label: 'Shopping Bag'}]} className="mb-6" />

      <div className="border-b border-[#E2DDD3] pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          Order Review
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513]">Shopping Bag</h1>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Line Items Table */}
        <div className="lg:col-span-8">
          <div className="divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
            {cartItems.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-5">
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${item.slug}`)}
                    className="h-24 w-28 shrink-0 border border-[#E2DDD3]"
                  >
                    <StudioImage src={item.image} alt={item.title} containerClassName="h-full w-full" />
                  </button>
                  <div>
                    <p className="font-mono text-[11px] text-[#8B8478]">{item.sku}</p>
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${item.slug}`)}
                      className="mt-0.5 text-base font-semibold text-[#161513] hover:text-[#8B5E34]"
                    >
                      {item.title}
                    </button>
                    <p className="mt-1 text-xs text-[#59544C]">{item.variantLabel}</p>
                    <p className="mt-1 font-mono text-xs tabular-nums text-[#59544C]">
                      {formatMoneyExact(item.priceCents)} each
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <div className="inline-flex items-center border border-[#CFC8BA] bg-white">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                      aria-label="Decrease quantity"
                      className="flex h-9 w-9 items-center justify-center text-[#161513] hover:bg-[#EFECE4]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center font-mono text-xs tabular-nums text-[#161513]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                      aria-label="Increase quantity"
                      className="flex h-9 w-9 items-center justify-center text-[#161513] hover:bg-[#EFECE4]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="w-24 text-right font-mono text-sm font-medium tabular-nums text-[#161513]">
                    {formatMoneyExact(item.priceCents * item.quantity)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId, item.variantId)}
                    aria-label="Remove item"
                    className="text-[#8B8478] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Summary & Promo Box */}
        <div className="lg:col-span-4">
          <div className="border border-[#E2DDD3] bg-white p-6">
            <h2 className="font-serif text-2xl font-medium text-[#161513]">Order Summary</h2>

            {/* Promo Code */}
            <form onSubmit={handleApplyCoupon} className="mt-5">
              <label className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#59544C]">
                Promo Code (Try ATELIER10)
              </label>
              <div className="mt-2 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B8478]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="ENTER CODE"
                    className="h-10 w-full border border-[#CFC8BA] pl-8 pr-3 font-mono text-xs uppercase text-[#161513] focus:border-[#161513] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={checkingCoupon}
                  className="h-10 border border-[#161513] px-4 text-xs font-medium uppercase tracking-[0.1em] text-[#161513] hover:bg-[#161513] hover:text-white"
                >
                  Apply
                </button>
              </div>
              {couponFeedback && (
                <p
                  className={`mt-2 text-xs ${
                    couponFeedback.ok ? 'text-[#1E4638]' : 'text-[#B91C1C]'
                  }`}
                >
                  {couponFeedback.message}
                </p>
              )}
              {appliedCoupon && (
                <div className="mt-3 flex items-center justify-between border border-[#D4CEC2] bg-[#EFECE4] px-3 py-2 text-xs">
                  <span className="font-mono font-medium text-[#1E4638]">
                    {appliedCoupon.code} applied
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    aria-label="Remove promo code"
                    className="text-[#59544C] hover:text-[#161513]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </form>

            {/* Totals Breakdown */}
            <div className="mt-6 space-y-3 border-t border-[#E2DDD3] pt-5 text-sm">
              <div className="flex justify-between text-[#59544C]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#161513]">
                  {formatMoneyExact(cartSubtotalCents)}
                </span>
              </div>
              {discountCents > 0 && (
                <div className="flex justify-between text-[#1E4638]">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">−{formatMoneyExact(discountCents)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#59544C]">
                <span>Standard Insured Shipping</span>
                <span className="font-mono tabular-nums text-[#161513]">
                  {estimatedShipping === 0 ? 'Complimentary' : formatMoneyExact(estimatedShipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#E2DDD3] pt-3 text-base font-semibold text-[#161513]">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">{formatMoneyExact(totalCents)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="mt-6 flex w-full items-center justify-center gap-2 bg-[#161513] py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
