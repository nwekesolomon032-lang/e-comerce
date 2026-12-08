import React, {useEffect, useMemo, useState} from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  ShieldAlert,
  Tag,
  Truck,
} from 'lucide-react';
import {doc, getDoc, serverTimestamp, setDoc, updateDoc} from 'firebase/firestore';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {db, handleFirestoreError, OperationType} from '../lib/firebase';
import type {ShippingAddress, StoreOrder} from '../types/store';
import {formatMoneyExact} from '../utils/currency';

export function CheckoutPage() {
  const {
    currentPath,
    navigate,
    user,
    signInWithGoogle,
    cartItems,
    cartSubtotalCents,
    discountCents,
    appliedCoupon,
    applyCouponCode,
    removeCoupon,
    clearCart,
    customerAddresses,
    settings,
  } = useStore();

  const queryParams = useMemo(() => {
    const idx = currentPath.indexOf('?');
    return new URLSearchParams(idx >= 0 ? currentPath.slice(idx) : '');
  }, [currentPath]);

  const returnStatus = queryParams.get('payment_status');
  const returnSessionId = queryParams.get('session_id');
  const returnOrderId = queryParams.get('order_id');

  const [stripeConfigured, setStripeConfigured] = useState<boolean | null>(null);
  const [verifyingSession, setVerifyingSession] = useState(false);
  const [verifiedReceipt, setVerifiedReceipt] = useState<StoreOrder | null>(null);
  const [verificationError, setVerificationError] = useState('');

  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'pay_on_delivery'>('stripe');
  const [selectedAddressId, setSelectedAddressId] = useState<string>('new');
  const [address, setAddress] = useState<ShippingAddress>({
    fullName: user?.displayName || '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    postalCode: '',
    country: 'United States',
  });
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Check payment gateway availability from server
  useEffect(() => {
    let active = true;
    fetch('/api/payments/config')
      .then((r) => r.json())
      .then((data: {configured?: boolean}) => {
        if (!active) return;
        const configured = Boolean(data.configured);
        setStripeConfigured(configured);
        if (!configured) {
          setPaymentMethod('pay_on_delivery');
        }
      })
      .catch(() => {
        if (!active) return;
        setStripeConfigured(false);
        setPaymentMethod('pay_on_delivery');
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync customer details when user / saved addresses load
  useEffect(() => {
    if (user) {
      setCustomerEmail((prev) => prev || user.email || '');
      setAddress((prev) => ({
        ...prev,
        fullName: prev.fullName || user.displayName || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    if (customerAddresses.length > 0 && selectedAddressId === 'new' && !address.line1) {
      const def = customerAddresses.find((a) => a.isDefault) || customerAddresses[0];
      if (def) {
        setSelectedAddressId(def.id);
        setAddress({
          fullName: def.fullName,
          phone: def.phone,
          line1: def.line1,
          line2: def.line2,
          city: def.city,
          postalCode: def.postalCode,
          country: def.country,
        });
      }
    }
  }, [customerAddresses]);

  // Verify returning Stripe Checkout Session server-side
  useEffect(() => {
    if (returnStatus !== 'success' || !returnSessionId || !returnOrderId) return;
    if (!user) return;

    let cancelled = false;
    const verify = async () => {
      setVerifyingSession(true);
      setVerificationError('');
      try {
        const res = await fetch(
          `/api/payments/verify-session?session_id=${encodeURIComponent(returnSessionId)}`,
        );
        const data = (await res.json()) as {
          verified?: boolean;
          paymentStatus?: string;
          message?: string;
        };

        if (!res.ok || !data.verified) {
          if (!cancelled) {
            setVerificationError(
              data.message || 'Payment verification with Stripe could not be confirmed.',
            );
          }
          return;
        }

        const orderRef = doc(db, 'storeOrders', returnOrderId);
        await updateDoc(orderRef, {
          paymentStatus: 'paid',
          paymentSessionId: returnSessionId,
          updatedAt: serverTimestamp(),
        });

        const snap = await getDoc(orderRef);
        if (!cancelled && snap.exists()) {
          setVerifiedReceipt({id: snap.id, ...(snap.data() as Omit<StoreOrder, 'id'>)});
          clearCart();
        }
      } catch (err) {
        if (!cancelled) {
          setVerificationError(
            err instanceof Error ? err.message : 'Unable to finalize verified order.',
          );
        }
      } finally {
        if (!cancelled) setVerifyingSession(false);
      }
    };

    void verify();
    return () => {
      cancelled = true;
    };
  }, [returnStatus, returnSessionId, returnOrderId, user]);

  const standardShipping =
    cartSubtotalCents >= settings.freeShippingThresholdCents ? 0 : settings.standardShippingCents;
  const shippingCents =
    deliveryMethod === 'express' ? settings.expressShippingCents : standardShipping;
  const totalCents = Math.max(0, cartSubtotalCents - discountCents + shippingCents);

  const handleSelectSavedAddress = (addrId: string) => {
    setSelectedAddressId(addrId);
    if (addrId === 'new') return;
    const found = customerAddresses.find((a) => a.id === addrId);
    if (found) {
      setAddress({
        fullName: found.fullName,
        phone: found.phone,
        line1: found.line1,
        line2: found.line2,
        city: found.city,
        postalCode: found.postalCode,
        country: found.country,
      });
    }
  };

  const handleCouponApply = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await applyCouponCode(couponInput);
    setCouponMsg(res.message);
    if (res.ok) setCouponInput('');
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutError('');

    if (!user) {
      setCheckoutError('Please sign in with Google above so your order and receipt are secured to your account.');
      return;
    }
    if (cartItems.length === 0) {
      setCheckoutError('Your bag is empty.');
      return;
    }
    if (!address.fullName.trim() || !address.line1.trim() || !address.city.trim() || !address.postalCode.trim()) {
      setCheckoutError('Please complete your full shipping address before proceeding.');
      return;
    }
    if (paymentMethod === 'stripe' && stripeConfigured === false) {
      setCheckoutError(
        'Stripe card checkout is not configured in environment secrets. Select Studio Invoice / Pay on Delivery below to place your order.',
      );
      return;
    }

    setSubmitting(true);
    const orderId = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const orderNumber = `VY-${String(Math.floor(100000 + Math.random() * 900000))}`;
    const selectedProvider = paymentMethod === 'pay_on_delivery' ? 'pay_on_delivery' : 'stripe';

    try {
      // 1. Persist pending order in Firestore
      try {
        await setDoc(doc(db, 'storeOrders', orderId), {
          customerId: user.uid,
          customerEmail: customerEmail.trim() || user.email || '',
          customerName: address.fullName.trim(),
          orderNumber,
          items: cartItems,
          subtotalCents: cartSubtotalCents,
          discountCents,
          shippingCents,
          totalCents,
          couponCode: appliedCoupon?.code || '',
          deliveryMethod,
          shippingAddress: address,
          paymentStatus: 'pending_payment',
          paymentProvider: selectedProvider,
          paymentSessionId: '',
          fulfillmentStatus: 'processing',
          trackingNumber: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `storeOrders/${orderId}`);
      }

      // 2A. Studio Invoice / Pay on Delivery completes reservation directly with honest pending_payment status
      if (paymentMethod === 'pay_on_delivery') {
        const snap = await getDoc(doc(db, 'storeOrders', orderId));
        if (snap.exists()) {
          setVerifiedReceipt({id: snap.id, ...(snap.data() as Omit<StoreOrder, 'id'>)});
        } else {
          setVerifiedReceipt({
            id: orderId,
            customerId: user.uid,
            customerEmail: customerEmail.trim() || user.email || '',
            customerName: address.fullName.trim(),
            orderNumber,
            items: cartItems,
            subtotalCents: cartSubtotalCents,
            discountCents,
            shippingCents,
            totalCents,
            couponCode: appliedCoupon?.code || '',
            deliveryMethod,
            shippingAddress: address,
            paymentStatus: 'pending_payment',
            paymentProvider: 'pay_on_delivery',
            paymentSessionId: '',
            fulfillmentStatus: 'processing',
            trackingNumber: '',
          });
        }
        clearCart();
        setSubmitting(false);
        return;
      }

      // 2B. Request genuine Stripe Checkout Session from backend
      const res = await fetch('/api/payments/create-checkout-session', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          orderId,
          orderNumber,
          customerEmail: customerEmail.trim() || user.email || '',
          currency: 'usd',
          items: cartItems.map((item) => ({
            title: item.title,
            variantLabel: item.variantLabel,
            unitAmountCents: item.priceCents,
            quantity: item.quantity,
          })),
          shippingCents,
          discountCents,
          origin: window.location.origin,
        }),
      });

      const payload = (await res.json()) as {
        sessionId?: string;
        url?: string;
        error?: string;
        message?: string;
      };

      if (!res.ok || !payload.url) {
        setCheckoutError(
          payload.message ||
            'Unable to initialize Stripe Checkout session. Your pending order reference has been saved.',
        );
        setSubmitting(false);
        return;
      }

      if (payload.sessionId) {
        await updateDoc(doc(db, 'storeOrders', orderId), {
          paymentSessionId: payload.sessionId,
          updatedAt: serverTimestamp(),
        });
      }

      window.location.assign(payload.url);
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : 'Unable to complete checkout.',
      );
      setSubmitting(false);
    }
  };

  // Loading Stripe Return Verification
  if (verifyingSession) {
    return (
      <div className="mx-auto max-w-[700px] px-5 py-24 text-center">
        <Loader2 className="mx-auto h-10 w-10 animate-spin text-[#1E4638]" />
        <h1 className="mt-5 font-serif text-3xl text-[#161513]">
          Verifying Payment with Stripe
        </h1>
        <p className="mt-2 text-sm text-[#59544C]">
          Confirming settled funds with the payment provider before issuing your workshop receipt...
        </p>
      </div>
    );
  }

  // Verified or Reserved Order Confirmation Screen
  if (verifiedReceipt) {
    const isInvoiceOrder = verifiedReceipt.paymentProvider === 'pay_on_delivery';
    return (
      <div className="mx-auto max-w-[820px] px-5 py-16 sm:px-8">
        <div className="border border-[#CFC8BA] bg-white p-8 sm:p-10">
          <div className="flex items-center gap-3 text-[#1E4638]">
            <CheckCircle2 className="h-7 w-7" />
            <span className="text-xs font-semibold uppercase tracking-[0.16em]">
              {isInvoiceOrder
                ? 'Reserved · Payment Due on Delivery / Studio Invoice'
                : 'Payment Verified via Stripe'}
            </span>
          </div>
          <h1 className="mt-4 font-serif text-4xl font-medium text-[#161513]">
            Order {verifiedReceipt.orderNumber} Confirmed
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#59544C]">
            {isInvoiceOrder
              ? `Thank you, ${verifiedReceipt.customerName}. Your studio order has been logged for fulfillment with payment due upon courier delivery or studio invoice settlement.`
              : `Thank you, ${verifiedReceipt.customerName}. Your payment has cleared and your pieces are queued for inspection and insured dispatch.`}
          </p>

          <div className="mt-8 divide-y divide-[#E2DDD3] border-y border-[#E2DDD3]">
            {verifiedReceipt.items.map((item) => (
              <div
                key={`${item.productId}-${item.variantId}`}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-[#161513]">
                    {item.title} × {item.quantity}
                  </p>
                  <p className="text-xs text-[#59544C]">{item.variantLabel}</p>
                </div>
                <span className="font-mono tabular-nums text-[#161513]">
                  {formatMoneyExact(item.priceCents * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between text-base font-semibold text-[#161513]">
            <span>{isInvoiceOrder ? 'Amount Due on Delivery / Invoice' : 'Total Paid'}</span>
            <span className="font-mono tabular-nums">
              {formatMoneyExact(verifiedReceipt.totalCents)}
            </span>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/account?tab=orders')}
              className="bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
            >
              View Order History
            </button>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="border border-[#CFC8BA] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#161513]"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 lg:py-16">
      <div className="border-b border-[#E2DDD3] pb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
          Encrypted Checkout
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513]">
          Shipping & Payment
        </h1>
      </div>

      {returnStatus === 'cancelled' && (
        <div className="mt-6 flex items-start gap-3 border border-[#D97706] bg-[#FEF3C7] p-4 text-sm text-[#92400E]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Stripe checkout was cancelled before payment completed. Your shopping bag remains intact so you may review or retry at any time.
          </p>
        </div>
      )}

      {verificationError && (
        <div className="mt-6 flex items-start gap-3 border border-[#DC2626] bg-[#FEE2E2] p-4 text-sm text-[#991B1B]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{verificationError}</p>
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="mt-12 border border-[#E2DDD3] bg-white p-12 text-center">
          <p className="font-serif text-2xl text-[#161513]">Your bag has no items for checkout</p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="mt-6 bg-[#161513] px-6 py-3 text-xs uppercase tracking-[0.14em] text-[#F8F6F2]"
          >
            Return to Catalog
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmitOrder} className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Checkout Form */}
          <div className="space-y-8 lg:col-span-7">
            {/* Step 1: Account Verification */}
            <section className="border border-[#E2DDD3] bg-white p-6">
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                1. Client Account
              </h2>
              {!user ? (
                <div className="mt-4 flex flex-col items-start justify-between gap-4 border border-[#CFC8BA] bg-[#EFECE4] p-4 sm:flex-row sm:items-center">
                  <p className="text-xs leading-relaxed text-[#59544C]">
                    Sign in with Google to secure your order receipt, payment verification, and tracking updates.
                  </p>
                  <button
                    type="button"
                    onClick={() => void signInWithGoogle()}
                    className="shrink-0 bg-[#161513] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638]"
                  >
                    Sign In with Google
                  </button>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-[#59544C]">Signed In As</label>
                    <p className="mt-1 text-sm font-medium text-[#161513]">
                      {user.displayName || user.email}
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs text-[#59544C]">Receipt Email</label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Step 2: Shipping Address */}
            <section className="border border-[#E2DDD3] bg-white p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-medium text-[#161513]">
                  2. Shipping Address
                </h2>
                {customerAddresses.length > 0 && (
                  <select
                    value={selectedAddressId}
                    onChange={(e) => handleSelectSavedAddress(e.target.value)}
                    aria-label="Choose saved shipping address"
                    className="h-9 border border-[#CFC8BA] bg-white px-3 text-xs text-[#161513]"
                  >
                    {customerAddresses.map((addr) => (
                      <option key={addr.id} value={addr.id}>
                        {addr.label} — {addr.line1}
                      </option>
                    ))}
                    <option value="new">Enter New Address</option>
                  </select>
                )}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#59544C]">Recipient Full Name</label>
                  <input
                    type="text"
                    required
                    value={address.fullName}
                    onChange={(e) => setAddress({...address, fullName: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Courier Phone</label>
                  <input
                    type="tel"
                    required
                    value={address.phone}
                    onChange={(e) => setAddress({...address, phone: e.target.value})}
                    placeholder="+1 212 555 0199"
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#59544C]">Street Address</label>
                  <input
                    type="text"
                    required
                    value={address.line1}
                    onChange={(e) => setAddress({...address, line1: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#59544C]">Apartment / Suite (Optional)</label>
                  <input
                    type="text"
                    value={address.line2}
                    onChange={(e) => setAddress({...address, line2: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">City</label>
                  <input
                    type="text"
                    required
                    value={address.city}
                    onChange={(e) => setAddress({...address, city: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Postal Code</label>
                  <input
                    type="text"
                    required
                    value={address.postalCode}
                    onChange={(e) => setAddress({...address, postalCode: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm focus:border-[#161513] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#59544C]">Country</label>
                  <input
                    type="text"
                    required
                    value={address.country}
                    onChange={(e) => setAddress({...address, country: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* Step 3: Delivery Options */}
            <section className="border border-[#E2DDD3] bg-white p-6">
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                3. Courier Method
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod('standard')}
                  className={`flex items-start justify-between border p-4 text-left ${
                    deliveryMethod === 'standard'
                      ? 'border-[#161513] bg-[#F8F6F2]'
                      : 'border-[#CFC8BA] bg-white'
                  }`}
                >
                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#161513]">
                      <Truck className="h-3.5 w-3.5" />
                      <span>Standard Insured</span>
                    </p>
                    <p className="mt-1 text-xs text-[#59544C]">3–5 business days via tracked ground</p>
                  </div>
                  <span className="font-mono text-xs font-medium tabular-nums text-[#161513]">
                    {standardShipping === 0 ? 'FREE' : formatMoneyExact(standardShipping)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeliveryMethod('express')}
                  className={`flex items-start justify-between border p-4 text-left ${
                    deliveryMethod === 'express'
                      ? 'border-[#161513] bg-[#F8F6F2]'
                      : 'border-[#CFC8BA] bg-white'
                  }`}
                >
                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#161513]">
                      <Truck className="h-3.5 w-3.5" />
                      <span>Express Priority Air</span>
                    </p>
                    <p className="mt-1 text-xs text-[#59544C]">1–2 business days direct courier</p>
                  </div>
                  <span className="font-mono text-xs font-medium tabular-nums text-[#161513]">
                    {formatMoneyExact(settings.expressShippingCents)}
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Summary & Payment Provider Panel */}
          <div className="lg:col-span-5">
            <div className="border border-[#E2DDD3] bg-white p-6 lg:sticky lg:top-24">
              <h2 className="font-serif text-2xl font-medium text-[#161513]">Order Summary</h2>

              <ul className="mt-5 divide-y divide-[#EFECE4] border-y border-[#E2DDD3]">
                {cartItems.map((item) => (
                  <li key={`${item.productId}-${item.variantId}`} className="flex items-center gap-3 py-3">
                    <StudioImage
                      src={item.image}
                      alt={item.title}
                      containerClassName="h-14 w-16 shrink-0 border border-[#E2DDD3]"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#161513]">{item.title}</p>
                      <p className="truncate text-[11px] text-[#59544C]">
                        {item.variantLabel} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#161513]">
                      {formatMoneyExact(item.priceCents * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Promo Input */}
              <div className="mt-5 flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B8478]" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Promo code"
                    className="h-9 w-full border border-[#CFC8BA] pl-8 pr-3 font-mono text-xs uppercase focus:border-[#161513] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleCouponApply}
                  className="h-9 border border-[#161513] px-4 text-xs font-medium uppercase tracking-[0.1em] hover:bg-[#EFECE4]"
                >
                  Apply
                </button>
              </div>
              {couponMsg && <p className="mt-1.5 text-xs text-[#59544C]">{couponMsg}</p>}
              {appliedCoupon && (
                <div className="mt-2 flex items-center justify-between text-xs text-[#1E4638]">
                  <span className="font-mono">{appliedCoupon.code} applied</span>
                  <button type="button" onClick={removeCoupon} className="underline">
                    Remove
                  </button>
                </div>
              )}

              {/* Totals */}
              <div className="mt-5 space-y-2.5 border-t border-[#E2DDD3] pt-4 text-sm">
                <div className="flex justify-between text-[#59544C]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-[#161513]">
                    {formatMoneyExact(cartSubtotalCents)}
                  </span>
                </div>
                {discountCents > 0 && (
                  <div className="flex justify-between text-[#1E4638]">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">−{formatMoneyExact(discountCents)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#59544C]">
                  <span>Courier Shipping</span>
                  <span className="font-mono tabular-nums text-[#161513]">
                    {shippingCents === 0 ? 'Complimentary' : formatMoneyExact(shippingCents)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E2DDD3] pt-3 text-base font-semibold text-[#161513]">
                  <span>Total Due</span>
                  <span className="font-mono tabular-nums">{formatMoneyExact(totalCents)}</span>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="mt-6 border-t border-[#E2DDD3] pt-5">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#161513]">
                  Payment Method
                </p>
                <div className="mt-3 space-y-2.5">
                  <label
                    className={`flex cursor-pointer items-start gap-3 border p-3.5 text-xs ${
                      paymentMethod === 'pay_on_delivery'
                        ? 'border-[#161513] bg-[#F8F6F2]'
                        : 'border-[#CFC8BA] bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'pay_on_delivery'}
                      onChange={() => setPaymentMethod('pay_on_delivery')}
                      className="mt-0.5 accent-[#161513]"
                    />
                    <div>
                      <p className="font-semibold text-[#161513]">
                        Studio Invoice / Pay on Delivery
                      </p>
                      <p className="mt-0.5 text-[#59544C]">
                        Reserve inventory immediately with pending payment settled upon courier delivery or atelier invoice.
                      </p>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 border p-3.5 text-xs ${
                      stripeConfigured === false
                        ? 'cursor-not-allowed border-[#E2DDD3] bg-[#F4F2ED] opacity-75'
                        : paymentMethod === 'stripe'
                        ? 'cursor-pointer border-[#161513] bg-[#F8F6F2]'
                        : 'cursor-pointer border-[#CFC8BA] bg-white'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      disabled={stripeConfigured === false}
                      checked={paymentMethod === 'stripe'}
                      onChange={() => setPaymentMethod('stripe')}
                      className="mt-0.5 accent-[#161513]"
                    />
                    <div>
                      <p className="font-semibold text-[#161513]">
                        Card Checkout via Stripe
                      </p>
                      <p className="mt-0.5 text-[#59544C]">
                        {stripeConfigured === false
                          ? 'Unavailable until STRIPE_SECRET_KEY is configured in server secrets.'
                          : 'Server-verified credit & debit card session hosted by Stripe.'}
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {stripeConfigured === false && paymentMethod === 'stripe' && (
                <div className="mt-4 border border-[#D97706] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#92400E]">
                  <div className="flex items-center gap-2 font-semibold">
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                    <span>Live Stripe Gateway Not Configured Yet</span>
                  </div>
                  <p className="mt-1">
                    Add <code className="font-mono font-semibold">STRIPE_SECRET_KEY</code> in environment secrets or use Studio Invoice / Pay on Delivery above.
                  </p>
                </div>
              )}

              {checkoutError && (
                <p className="mt-4 border border-[#DC2626] bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">
                  {checkoutError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !user || (paymentMethod === 'stripe' && stripeConfigured === false)}
                className="mt-6 flex w-full items-center justify-center gap-2 bg-[#161513] py-4 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638] disabled:cursor-not-allowed disabled:bg-[#8B8478]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>
                      {paymentMethod === 'pay_on_delivery'
                        ? 'Reserving Studio Order...'
                        : 'Connecting to Stripe...'}
                    </span>
                  </>
                ) : paymentMethod === 'pay_on_delivery' ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Place Order ({formatMoneyExact(totalCents)} Due on Delivery)</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    <span>Pay {formatMoneyExact(totalCents)} via Stripe</span>
                  </>
                )}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-[#8B8478]">
                <Lock className="h-3 w-3" />
                <span>
                  {paymentMethod === 'pay_on_delivery'
                    ? 'Order recorded directly in your account · Payment settled on delivery or invoice'
                    : 'Server-verified Stripe Checkout session · No card data touches our database'}
                </span>
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
