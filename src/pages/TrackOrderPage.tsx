import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  MapPin,
  Package,
  Search,
  Truck,
} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import type {StoreOrder} from '../types/store';
import {formatMoneyExact, formatTimestamp} from '../utils/currency';

const STAGES: Array<{
  key: 'processing' | 'shipped' | 'delivered';
  label: string;
  caption: string;
}> = [
  {
    key: 'processing',
    label: 'Order Logged & Bench Check',
    caption: 'Workshop inspection and protective crating',
  },
  {
    key: 'shipped',
    label: 'Courier Dispatched',
    caption: 'Handed to insured carrier with tracking code',
  },
  {
    key: 'delivered',
    label: 'Delivered',
    caption: 'Signed receipt at destination address',
  },
];

function getStageIndex(status: StoreOrder['fulfillmentStatus']): number {
  if (status === 'delivered') return 2;
  if (status === 'shipped') return 1;
  return 0;
}

export function TrackOrderPage() {
  const {
    currentPath,
    navigate,
    user,
    authReady,
    isAdmin,
    customerOrders,
    adminOrders,
    settings,
  } = useStore();

  const initialQueryOrder = useMemo(() => {
    const idx = currentPath.indexOf('?');
    const params = new URLSearchParams(idx >= 0 ? currentPath.slice(idx) : '');
    return params.get('order') || '';
  }, [currentPath]);

  const [orderInput, setOrderInput] = useState(initialQueryOrder);
  const [searchedCode, setSearchedCode] = useState(initialQueryOrder);

  useEffect(() => {
    if (initialQueryOrder) {
      setOrderInput(initialQueryOrder);
      setSearchedCode(initialQueryOrder);
    }
  }, [initialQueryOrder]);

  const searchableOrders = useMemo(() => {
    if (!user) return [];
    return isAdmin ? adminOrders : customerOrders;
  }, [user, isAdmin, adminOrders, customerOrders]);

  const matchedOrder = useMemo(() => {
    if (!user) return null;
    const normalized = searchedCode.trim().toUpperCase();
    if (!normalized) {
      return searchableOrders[0] || null;
    }
    return (
      searchableOrders.find(
        (o) =>
          o.orderNumber.toUpperCase() === normalized ||
          o.id.toUpperCase() === normalized,
      ) || null
    );
  }, [user, searchedCode, searchableOrders]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = orderInput.trim();
    setSearchedCode(cleaned);
    if (cleaned) {
      navigate(`/track-order?order=${encodeURIComponent(cleaned)}`);
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-8 lg:py-16">
      <Breadcrumbs items={[{label: 'Track Order'}]} className="mb-8" />

      <div className="border-b border-[#E2DDD3] pb-8">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          Workshop Dispatch & Logistics
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
          Track Your Order
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#59544C]">
          Enter your VEYORA order number (e.g. VY-104200) to follow workshop inspection, insured courier handover, and delivery progress.
        </p>

        <form onSubmit={handleLookup} className="mt-7 flex max-w-xl flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B8478]" />
            <input
              type="text"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="Order reference (e.g. VY-482910)"
              aria-label="Order reference number"
              className="h-12 w-full border border-[#CFC8BA] bg-white pl-10 pr-4 font-mono text-sm uppercase text-[#161513] placeholder:normal-case placeholder:font-sans placeholder:text-[#8B8478] focus:border-[#161513] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-12 bg-[#161513] px-7 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638]"
          >
            Track Shipment
          </button>
        </form>
      </div>

      {/* Main Content */}
      <div className="mt-10">
        {!authReady ? (
          <p className="text-sm text-[#59544C]">Checking your signed-in session...</p>
        ) : !user ? (
          <div className="grid grid-cols-1 gap-8 border border-[#CFC8BA] bg-white p-8 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-2 text-[#8B5E34]">
                <Lock className="h-4 w-4" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em]">
                  Client Privacy Protection
                </span>
              </div>
              <h2 className="mt-3 font-serif text-2xl font-medium text-[#161513] sm:text-3xl">
                Sign In to Access Live Shipment Data
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#59544C]">
                Because courier tracking details include your recipient address and order contents, VEYORA requires Google account verification before displaying live order status.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigate(
                      orderInput.trim()
                        ? `/login?redirect=${encodeURIComponent(`/track-order?order=${orderInput.trim()}`)}`
                        : '/login?redirect=/track-order',
                    )
                  }
                  className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
                >
                  <span>Sign In to View Orders</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="border border-[#CFC8BA] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:border-[#161513]"
                >
                  Ask Studio Concierge
                </button>
              </div>
            </div>
            <div className="border-t border-[#E2DDD3] pt-6 text-xs leading-relaxed text-[#59544C] lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="font-semibold uppercase tracking-[0.12em] text-[#161513]">
                Standard Dispatch Window
              </p>
              <p className="mt-2">
                In-stock items dispatch within 1–2 business days from Brooklyn via insured ground or express air.
              </p>
              <p className="mt-4 font-mono text-[#8B5E34]">{settings.supportEmail}</p>
            </div>
          </div>
        ) : searchableOrders.length === 0 ? (
          <div className="border border-[#E2DDD3] bg-white p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-[#CFC8BA]" />
            <h2 className="mt-4 font-serif text-2xl font-medium text-[#161513]">
              No Orders Found Under {user.email}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#59544C]">
              You have not placed an order under this signed-in account yet, or your order was submitted under a different Google address.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2]"
              >
                Explore Catalog
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="border border-[#CFC8BA] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#161513]"
              >
                Contact Concierge
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Quick-Select Recent Orders */}
            {searchableOrders.length > 1 && (
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8B8478]">
                  Recent Account Orders
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {searchableOrders.slice(0, 6).map((ord) => {
                    const active = matchedOrder?.id === ord.id;
                    return (
                      <button
                        key={ord.id}
                        type="button"
                        onClick={() => {
                          setOrderInput(ord.orderNumber);
                          setSearchedCode(ord.orderNumber);
                        }}
                        className={`border px-3.5 py-2 font-mono text-xs transition-colors ${
                          active
                            ? 'border-[#161513] bg-[#161513] text-[#F8F6F2]'
                            : 'border-[#CFC8BA] bg-white text-[#161513] hover:border-[#161513]'
                        }`}
                      >
                        {ord.orderNumber} · {ord.fulfillmentStatus.toUpperCase()}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!matchedOrder ? (
              <div className="border border-[#D97706] bg-[#FFFBEB] p-6 text-sm text-[#92400E]">
                <div className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4" />
                  <span>Order &ldquo;{searchedCode}&rdquo; Not Matched</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed">
                  Double-check your order number (for example VY-104200) or select one of your recent account orders above.
                </p>
              </div>
            ) : (
              <div className="border border-[#CFC8BA] bg-white p-7 sm:p-10">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DDD3] pb-6">
                  <div>
                    <p className="font-mono text-lg font-semibold text-[#161513]">
                      {matchedOrder.orderNumber}
                    </p>
                    <p className="mt-1 text-xs text-[#59544C]">
                      Placed {formatTimestamp(matchedOrder.createdAt)} ·{' '}
                      {matchedOrder.deliveryMethod === 'express'
                        ? 'Express Priority Air'
                        : 'Standard Insured Ground'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="border border-[#CFC8BA] px-3 py-1 font-mono text-xs uppercase text-[#161513]">
                      {matchedOrder.paymentStatus.replace('_', ' ')}
                    </span>
                    <span className="bg-[#161513] px-3 py-1 font-mono text-xs uppercase text-[#F8F6F2]">
                      {matchedOrder.fulfillmentStatus}
                    </span>
                  </div>
                </div>

                {/* Progress Timeline */}
                {matchedOrder.fulfillmentStatus === 'cancelled' ? (
                  <div className="mt-6 border border-[#DC2626] bg-[#FEF2F2] p-5 text-sm text-[#991B1B]">
                    This order has been marked cancelled. Reach out to {settings.supportEmail} for assistance or refund questions.
                  </div>
                ) : (
                  <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {STAGES.map((stage, idx) => {
                      const activeIdx = getStageIndex(matchedOrder.fulfillmentStatus);
                      const completed = idx <= activeIdx;
                      return (
                        <div
                          key={stage.key}
                          className={`border p-4 ${
                            completed
                              ? 'border-[#1E4638] bg-[#F4F8F6]'
                              : 'border-[#E2DDD3] bg-[#FAF9F6] opacity-70'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#161513]">
                            <CheckCircle2
                              className={`h-4 w-4 ${
                                completed ? 'text-[#1E4638]' : 'text-[#CFC8BA]'
                              }`}
                            />
                            <span>{stage.label}</span>
                          </div>
                          <p className="mt-1.5 text-xs text-[#59544C]">
                            {stage.caption}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Carrier & Address Grid */}
                <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div className="border border-[#E2DDD3] bg-[#FAF9F6] p-5">
                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B5E34]">
                      <Truck className="h-3.5 w-3.5" />
                      <span>Carrier Tracking Number</span>
                    </p>
                    <p className="mt-2 font-mono text-sm font-semibold text-[#161513]">
                      {matchedOrder.trackingNumber || 'Awaiting courier scan (1–2 business days)'}
                    </p>
                  </div>

                  <div className="border border-[#E2DDD3] bg-[#FAF9F6] p-5">
                    <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B5E34]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Destination</span>
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#59544C]">
                      {matchedOrder.shippingAddress.fullName} ·{' '}
                      {matchedOrder.shippingAddress.line1},{' '}
                      {matchedOrder.shippingAddress.city}{' '}
                      {matchedOrder.shippingAddress.postalCode},{' '}
                      {matchedOrder.shippingAddress.country}
                    </p>
                  </div>
                </div>

                {/* Items Summary */}
                <div className="mt-8 divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
                  {matchedOrder.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.variantId}`}
                      className="flex items-center justify-between gap-4 py-3.5 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <StudioImage
                          src={item.image}
                          alt={item.title}
                          containerClassName="h-12 w-12 shrink-0 border border-[#E2DDD3]"
                        />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => navigate(`/products/${item.slug}`)}
                            className="truncate text-left font-medium text-[#161513] hover:text-[#8B5E34]"
                          >
                            {item.title} × {item.quantity}
                          </button>
                          <p className="text-xs text-[#59544C]">{item.variantLabel}</p>
                        </div>
                      </div>
                      <span className="font-mono tabular-nums text-[#161513] shrink-0">
                        {formatMoneyExact(item.priceCents * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-sm">
                    <span className="text-[#59544C]">Order Total: </span>
                    <span className="font-mono font-semibold text-[#161513]">
                      {formatMoneyExact(matchedOrder.totalCents)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/order-confirmation?order_id=${encodeURIComponent(matchedOrder.id)}`,
                        )
                      }
                      className="border border-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:bg-[#EFECE4]"
                    >
                      View Full Receipt
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/contact')}
                      className="border border-[#CFC8BA] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#59544C] hover:text-[#161513]"
                    >
                      Request Assistance
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
