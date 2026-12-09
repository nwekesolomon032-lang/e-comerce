import React, {useEffect} from 'react';
import {ArrowRight, Minus, Plus, ShoppingBag, Trash2, X} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {formatMoney, formatMoneyExact} from '../utils/currency';
import {StudioImage} from './StudioImage';

export function CartDrawer() {
  const {
    cartDrawerOpen,
    setCartDrawerOpen,
    cartItems,
    cartSubtotalCents,
    discountCents,
    updateCartQty,
    removeFromCart,
    settings,
    navigate,
  } = useStore();

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartDrawerOpen, setCartDrawerOpen]);

  if (!cartDrawerOpen) return null;

  const threshold = settings.freeShippingThresholdCents;
  const remainingForFree = Math.max(0, threshold - cartSubtotalCents);
  const progressPct = threshold > 0 ? Math.min(100, Math.round((cartSubtotalCents / threshold) * 100)) : 100;
  const estimatedShipping =
    cartSubtotalCents === 0 || cartSubtotalCents >= threshold ? 0 : settings.standardShippingCents;
  const estimatedTotal = Math.max(0, cartSubtotalCents - discountCents + estimatedShipping);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs"
        onClick={() => setCartDrawerOpen(false)}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#F8F6F2] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E2DDD3] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#161513]" />
            <h2 className="font-serif text-xl font-semibold text-[#161513]">Your Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Close bag drawer"
            className="flex h-8 w-8 items-center justify-center border border-[#E2DDD3] text-[#161513] hover:border-[#161513]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {cartItems.length > 0 && (
          <div className="border-b border-[#E2DDD3] bg-[#EFECE4] px-6 py-3">
            <p className="text-xs text-[#161513]">
              {remainingForFree === 0
                ? 'Your order qualifies for complimentary insured shipping.'
                : `Add ${formatMoney(remainingForFree)} more for complimentary insured shipping.`}
            </p>
            <div className="mt-2 h-1 w-full bg-[#DED8CC]">
              <div
                className="h-1 bg-[#1E4638] transition-all duration-300"
                style={{width: `${progressPct}%`}}
              />
            </div>
          </div>
        )}

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-[#CFC8BA]" />
              <p className="mt-4 font-serif text-xl text-[#161513]">Your bag is empty</p>
              <p className="mt-1.5 max-w-xs text-sm text-[#59544C]">
                Explore acoustic monitors, Tuscan leather goods, lighting, and kiln ceramics.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/shop');
                }}
                className="mt-6 bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2DDD3]">
              {cartItems.map((item) => (
                <li key={`${item.productId}-${item.variantId}`} className="flex gap-4 py-4">
                  <button
                    type="button"
                    onClick={() => {
                      setCartDrawerOpen(false);
                      navigate(`/products/${item.slug}`);
                    }}
                    className="h-20 w-24 shrink-0 border border-[#E2DDD3]"
                  >
                    <StudioImage src={item.image} alt={item.title} containerClassName="h-full w-full" />
                  </button>

                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            setCartDrawerOpen(false);
                            navigate(`/products/${item.slug}`);
                          }}
                          className="text-left text-sm font-semibold text-[#161513] hover:text-[#8B5E34]"
                        >
                          {item.title}
                        </button>
                        <p className="mt-0.5 text-xs text-[#59544C]">{item.variantLabel}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        aria-label={`Remove ${item.title}`}
                        className="text-[#8B8478] hover:text-[#B91C1C]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#CFC8BA] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.variantId, item.quantity - 1)}
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center text-[#161513] hover:bg-[#EFECE4]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-mono text-xs tabular-nums text-[#161513]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, item.variantId, item.quantity + 1)}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center text-[#161513] hover:bg-[#EFECE4]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-medium tabular-nums text-[#161513]">
                        {formatMoneyExact(item.priceCents * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Drawer Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-[#E2DDD3] bg-white px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#59544C]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#161513]">
                  {formatMoneyExact(cartSubtotalCents)}
                </span>
              </div>
              {discountCents > 0 && (
                <div className="flex justify-between text-[#1E4638]">
                  <span>Promo Discount</span>
                  <span className="font-mono tabular-nums">−{formatMoneyExact(discountCents)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#59544C]">
                <span>Estimated Shipping</span>
                <span className="font-mono tabular-nums text-[#161513]">
                  {estimatedShipping === 0 ? 'Complimentary' : formatMoneyExact(estimatedShipping)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#EFECE4] pt-2.5 text-base font-semibold text-[#161513]">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">{formatMoneyExact(estimatedTotal)}</span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/cart');
                }}
                className="border border-[#161513] bg-transparent py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] transition-colors hover:bg-[#EFECE4]"
              >
                View Bag
              </button>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="inline-flex items-center justify-center gap-2 bg-[#161513] py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638]"
              >
                <span>Checkout</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
