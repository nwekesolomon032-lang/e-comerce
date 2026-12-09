import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  MapPin,
  Package,
  Truck,
} from 'lucide-react';
import {doc, getDoc, serverTimestamp, updateDoc} from 'firebase/firestore';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {PopupBlockedRecovery} from '../components/PopupBlockedRecovery';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {db} from '../lib/firebase';
import type {StoreOrder} from '../types/store';
import {formatMoneyExact, formatTimestamp} from '../utils/currency';

export function OrderConfirmationPage() {
  const {
    currentPath,
    navigate,
    user,
    authReady,
    popupBlockedNotice,
    signInWithGoogle,
    clearCart,
    customerOrders,
    settings,
  } = useStore();

  const queryParams = useMemo(() => {
    const idx = currentPath.indexOf('?');
    return new URLSearchParams(idx >= 0 ? currentPath.slice(idx) : '');
  }, [currentPath]);

  const paymentStatus = queryParams.get('payment_status');
  const sessionId = queryParams.get('session_id');
  const orderId = queryParams.get('order_id');

  const [loading, setLoading] = useState(Boolean(orderId));
  const [order, setOrder] = useState<StoreOrder | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    if (!authReady) return;
    if (!user) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const resolveOrder = async () => {
      setLoading(true);
      setError('');

      try {
        if (paymentStatus === 'success' && sessionId) {
          const res = await fetch(
            `/api/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`,
          );
          const data = (await res.json()) as {
            verified?: boolean;
            message?: string;
          };

          if (!res.ok || !data.verified) {
            if (!cancelled) {
              setError(
                data.message ||
                  'Stripe payment verification could not be confirmed for this session.',
              );
            }
          } else {
            const orderRef = doc(db, 'storeOrders', orderId);
            await updateDoc(orderRef, {
              paymentStatus: 'paid',
              paymentSessionId: sessionId,
              updatedAt: serverTimestamp(),
            });
            if (!cancelled) {
              clearCart();
            }
          }
        }

        const snap = await getDoc(doc(db, 'storeOrders', orderId));
        if (!cancelled) {
          if (snap.exists()) {
            setOrder({id: snap.id, ...(snap.data() as Omit<StoreOrder, 'id'>)});
          } else {
            const localMatch = customerOrders.find((o) => o.id === orderId);
            if (localMatch) {
              setOrder(localMatch);
            } else {
              setError('We could not locate that order record under your signed-in account.');
            }
          }
        }
      } catch (err) {
        if (!cancelled) {
          const fallback = customerOrders.find((o) => o.id === orderId);
          if (fallback) {
            setOrder(fallback);
          } else {
            setError(
              err instanceof Error
                ? err.message
                : 'Unable to retrieve your order confirmation.',
            );
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void resolveOrder();
    return () => {
      cancelled = true;
    };
  }, [orderId, paymentStatus, sessionId, authReady, user, clearCart, customerOrders]);

  if (!authReady || loading) {
    return (
      <div className="mx-auto max-w-[780px] px-5 py-24 text-center">
        <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#1E4638]" />
        <h1 className="mt-5 font-serif text-3xl text-[#161513]">
          {paymentStatus === 'success'
            ? 'Verifying Stripe Payment'
            : 'Retrieving Order Confirmation'}
        </h1>
        <p className="mt-2 text-sm text-[#59544C]">
          Confirming your VEYORA order status and workshop dispatch details...
        </p>
      </div>
    );
  }

  if (orderId && !user) {
    return (
      <div className="mx-auto max-w-[680px] px-5 py-14 sm:px-8">
        <Breadcrumbs
          items={[
            {label: 'Checkout', to: '/checkout'},
            {label: 'Order Confirmation'},
          ]}
          className="mb-8"
        />
        <div className="border border-[#CFC8BA] bg-white p-8 text-center sm:p-10">
          <Package className="mx-auto h-9 w-9 text-[#8B5E34]" />
          <h1 className="mt-4 font-serif text-3xl font-medium text-[#161513]">
            Sign In to View Receipt
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#59544C]">
            Order receipts and shipping destinations are restricted to the verified client account that placed the purchase.
          </p>
          <button
            type="button"
            onClick={() => {
              void signInWithGoogle({redirectTo: currentPath}).catch(() => {});
            }}
            className="mt-6 bg-[#161513] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
          >
            Continue with Google
          </button>
          {popupBlockedNotice && (
            <PopupBlockedRecovery authOptions={{redirectTo: currentPath}} className="mt-5" />
          )}
        </div>
      </div>
    );
  }

  if (!orderId) {
    const latestOrder = customerOrders[0] || null;
    return (
      <div className="mx-auto max-w-[920px] px-5 py-12 sm:px-8 lg:py-16">
        <Breadcrumbs items={[{label: 'Order Confirmation'}]} className="mb-8" />
        <div className="border border-[#E2DDD3] bg-white p-8 sm:p-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
            Order Reference
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#161513] sm:text-4xl">
            Order Confirmation & Receipts
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#59544C]">
            {latestOrder
              ? `Your most recent order (${latestOrder.orderNumber}) is currently marked ${latestOrder.fulfillmentStatus}. Open the receipt below or look up any order reference.`
              : 'No active checkout session was supplied. Explore the collection or look up a previous order inside your account.'}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {latestOrder && (
              <button
                type="button"
                onClick={() =>
                  navigate(`/order-confirmation?order_id=${encodeURIComponent(latestOrder.id)}`)
                }
                className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
              >
                <span>Open Order {latestOrder.orderNumber}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/track-order')}
              className="border border-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:bg-[#EFECE4]"
            >
              Track an Order
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="border border-[#CFC8BA] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#59544C] hover:text-[#161513]"
            >
              Browse Catalog
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="mx-auto max-w-[760px] px-5 py-12 sm:px-8">
        <Breadcrumbs
          items={[
            {label: 'Checkout', to: '/checkout'},
            {label: 'Order Confirmation'},
          ]}
          className="mb-8"
        />
        <div className="border border-[#DC2626] bg-[#FEF2F2] p-8 text-[#991B1B]">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <h1 className="font-serif text-2xl font-medium">
              Confirmation Could Not Be Verified
            </h1>
          </div>
          <p className="mt-3 text-sm leading-relaxed">{error}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/account?tab=orders')}
              className="bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2]"
            >
              Check My Orders
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="border border-[#CFC8BA] bg-white px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#161513]"
            >
              Contact Concierge
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!order) return null;

  const isInvoiceOrder = order.paymentProvider === 'pay_on_delivery';
  const isPaid = order.paymentStatus === 'paid';

  return (
    <div className="mx-auto max-w-[960px] px-5 py-12 sm:px-8 lg:py-16">
      <Breadcrumbs
        items={[
          {label: 'Checkout', to: '/checkout'},
          {label: `Order ${order.orderNumber}`},
        ]}
        className="mb-8"
      />

      {error && (
        <div className="mb-6 flex items-start gap-3 border border-[#D97706] bg-[#FFFBEB] p-4 text-xs text-[#92400E]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="border border-[#CFC8BA] bg-white p-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-6">
          <div>
            <div className="flex items-center gap-2.5 text-[#1E4638]">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
                {isPaid
                  ? 'Payment Verified via Stripe'
                  : isInvoiceOrder
                  ? 'Reserved · Payment Due on Delivery / Studio Invoice'
                  : 'Order Logged · Pending Payment Confirmation'}
              </span>
            </div>
            <h1 className="mt-3 font-serif text-3xl font-medium text-[#161513] sm:text-4xl">
              Thank You, {order.customerName.split(' ')[0]}
            </h1>
            <p className="mt-2 text-sm text-[#59544C]">
              Confirmation issued for order{' '}
              <span className="font-mono font-semibold text-[#161513]">
                {order.orderNumber}
              </span>
              {order.createdAt ? ` · Placed ${formatTimestamp(order.createdAt)}` : ''}.
            </p>
          </div>

          <div className="border border-[#E2DDD3] bg-[#F8F6F2] px-4 py-3 text-right">
            <p className="text-[10px] uppercase tracking-[0.14em] text-[#8B8478]">
              Fulfillment Status
            </p>
            <p className="mt-1 font-mono text-xs font-semibold uppercase text-[#161513]">
              {order.fulfillmentStatus}
            </p>
          </div>
        </div>

        {/* Summary Grid */}
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="border border-[#E2DDD3] bg-[#FAF9F6] p-5">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B5E34]">
              <MapPin className="h-3.5 w-3.5" />
              <span>Delivery Destination</span>
            </p>
            <div className="mt-3 space-y-1 text-xs leading-relaxed text-[#59544C]">
              <p className="font-semibold text-[#161513]">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.line1}</p>
              {order.shippingAddress.line2 && <p>{order.shippingAddress.line2}</p>}
              <p>
                {order.shippingAddress.city}, {order.shippingAddress.postalCode}
              </p>
              <p>{order.shippingAddress.country}</p>
              {order.shippingAddress.phone && (
                <p className="pt-1 font-mono text-[#161513]">
                  {order.shippingAddress.phone}
                </p>
              )}
            </div>
          </div>

          <div className="border border-[#E2DDD3] bg-[#FAF9F6] p-5">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8B5E34]">
              <Truck className="h-3.5 w-3.5" />
              <span>Courier & Payment</span>
            </p>
            <div className="mt-3 space-y-2 text-xs text-[#59544C]">
              <p>
                <span className="text-[#8B8478]">Dispatch Tier:</span>{' '}
                <span className="font-medium text-[#161513]">
                  {order.deliveryMethod === 'express'
                    ? 'Express Priority Air (1–2 Business Days)'
                    : 'Standard Insured Ground (3–5 Business Days)'}
                </span>
              </p>
              <p>
                <span className="text-[#8B8478]">Payment Method:</span>{' '}
                <span className="font-medium text-[#161513]">
                  {isInvoiceOrder ? 'Studio Invoice / Pay on Delivery' : 'Stripe Card Checkout'}
                </span>
              </p>
              <p>
                <span className="text-[#8B8478]">Payment Status:</span>{' '}
                <span className="font-mono font-semibold uppercase text-[#161513]">
                  {order.paymentStatus.replace('_', ' ')}
                </span>
              </p>
              <p>
                <span className="text-[#8B8478]">Receipt Email:</span>{' '}
                <span className="text-[#161513]">{order.customerEmail}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Itemized Line Items */}
        <div className="mt-8">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B8478]">
            Order Pieces ({order.items.reduce((sum, i) => sum + i.quantity, 0)})
          </h2>
          <div className="mt-3 divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
            {order.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <StudioImage
                    src={item.image}
                    alt={item.title}
                    containerClassName="h-16 w-16 shrink-0 border border-[#E2DDD3]"
                  />
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => navigate(`/products/${item.slug}`)}
                      className="truncate text-left text-sm font-medium text-[#161513] hover:text-[#8B5E34]"
                    >
                      {item.title}
                    </button>
                    <p className="mt-0.5 text-xs text-[#59544C]">
                      {item.variantLabel} · Qty {item.quantity}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#8B8478]">
                      SKU {item.sku}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm tabular-nums text-[#161513] shrink-0">
                  {formatMoneyExact(item.priceCents * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Totals */}
        <div className="mt-6 ml-auto max-w-xs space-y-2 text-sm">
          <div className="flex justify-between text-[#59544C]">
            <span>Subtotal</span>
            <span className="font-mono tabular-nums text-[#161513]">
              {formatMoneyExact(order.subtotalCents)}
            </span>
          </div>
          {order.discountCents > 0 && (
            <div className="flex justify-between text-[#1E4638]">
              <span>
                Discount {order.couponCode ? `(${order.couponCode})` : ''}
              </span>
              <span className="font-mono tabular-nums">
                −{formatMoneyExact(order.discountCents)}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#59544C]">
            <span>Shipping</span>
            <span className="font-mono tabular-nums text-[#161513]">
              {order.shippingCents === 0
                ? 'Complimentary'
                : formatMoneyExact(order.shippingCents)}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#E2DDD3] pt-3 text-base font-semibold text-[#161513]">
            <span>{isPaid ? 'Total Paid' : 'Total Due'}</span>
            <span className="font-mono tabular-nums">
              {formatMoneyExact(order.totalCents)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2DDD3] pt-7">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                navigate(`/track-order?order=${encodeURIComponent(order.orderNumber)}`)
              }
              className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
            >
              <span>Track Shipment</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/account?tab=orders')}
              className="border border-[#161513] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:bg-[#EFECE4]"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="border border-[#CFC8BA] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#59544C] hover:text-[#161513]"
            >
              Continue Shopping
            </button>
          </div>
          <p className="text-xs text-[#8B8478]">
            Support desk: {settings.supportEmail}
          </p>
        </div>
      </div>
    </div>
  );
}
