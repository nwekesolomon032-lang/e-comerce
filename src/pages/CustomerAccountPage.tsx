import React, {useEffect, useMemo, useState} from 'react';
import {
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {PopupBlockedRecovery} from '../components/PopupBlockedRecovery';
import {ProductCard} from '../components/ProductCard';
import {useStore} from '../context/StoreContext';
import type {SavedCustomerAddress} from '../types/store';
import {formatMoneyExact, formatTimestamp} from '../utils/currency';

export function CustomerAccountPage() {
  const {
    currentPath,
    navigate,
    user,
    authReady,
    isAdmin,
    popupBlockedNotice,
    signInWithGoogle,
    signOutUser,
    customerProfile,
    updateCustomerProfile,
    customerOrders,
    customerAddresses,
    saveCustomerAddress,
    deleteCustomerAddress,
    wishlistIds,
    products,
  } = useStore();

  const initialTab = useMemo(() => {
    const idx = currentPath.indexOf('?');
    const p = new URLSearchParams(idx >= 0 ? currentPath.slice(idx) : '');
    const t = p.get('tab');
    if (t === 'orders' || t === 'addresses' || t === 'wishlist') return t;
    return 'profile';
  }, [currentPath]);

  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'addresses' | 'wishlist'>(initialTab);
  const [displayName, setDisplayName] = useState(
    customerProfile?.displayName || user?.displayName || '',
  );
  const [phone, setPhone] = useState(customerProfile?.phone || '');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (customerProfile?.displayName || user?.displayName) {
      setDisplayName(customerProfile?.displayName || user?.displayName || '');
    }
    if (customerProfile?.phone !== undefined) {
      setPhone(customerProfile.phone);
    }
  }, [customerProfile?.displayName, customerProfile?.phone, user?.displayName]);

  const [showAddrForm, setShowAddrForm] = useState(false);
  const [addrForm, setAddrForm] = useState<Omit<SavedCustomerAddress, 'id' | 'createdAt' | 'updatedAt'>>({
    label: 'Primary Residence',
    fullName: user?.displayName || '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    postalCode: '',
    country: 'United States',
    isDefault: true,
  });

  useEffect(() => {
    if (user?.displayName) {
      setAddrForm((prev) => (prev.fullName ? prev : {...prev, fullName: user.displayName || ''}));
    }
  }, [user?.displayName]);

  const wishlistedProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds],
  );

  if (!authReady) {
    return (
      <div className="mx-auto max-w-[1000px] px-5 py-20 text-center text-sm text-[#59544C]">
        Loading account...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[580px] px-5 py-14 sm:py-20">
        <Breadcrumbs items={[{label: 'Client Account'}]} className="mb-8" />
        <div className="border border-[#E2DDD3] bg-white p-8 text-center sm:p-10">
          <UserIcon className="mx-auto h-10 w-10 text-[#8B5E34]" />
          <h1 className="mt-4 font-serif text-3xl font-medium text-[#161513]">
            Client Account
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#59544C]">
            Sign in with your Google account to view order status, track shipments, manage saved delivery addresses, and sync your wishlist across devices.
          </p>
          <button
            type="button"
            onClick={() => {
              void signInWithGoogle({redirectTo: currentPath}).catch(() => {});
            }}
            className="mt-7 w-full bg-[#161513] py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638]"
          >
            Continue with Google
          </button>
          {popupBlockedNotice && (
            <PopupBlockedRecovery authOptions={{redirectTo: currentPath}} className="mt-5" />
          )}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-4 text-xs text-[#59544C]">
            <button
              type="button"
              onClick={() => navigate('/login?redirect=/account')}
              className="underline hover:text-[#161513]"
            >
              Client Sign In Page
            </button>
            <span className="text-[#CFC8BA]">·</span>
            <button
              type="button"
              onClick={() => navigate('/register?redirect=/account')}
              className="underline hover:text-[#161513]"
            >
              New Client Onboarding
            </button>
          </div>
          {wishlistedProducts.length > 0 && (
            <p className="mt-4 text-xs text-[#8B8478]">
              You currently have {wishlistedProducts.length} saved item{wishlistedProducts.length > 1 ? 's' : ''} in this browser.
            </p>
          )}
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateCustomerProfile({displayName, phone});
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCustomerAddress(addrForm);
    setShowAddrForm(false);
    setAddrForm({
      label: 'Studio / Office',
      fullName: user.displayName || '',
      phone: '',
      line1: '',
      line2: '',
      city: '',
      postalCode: '',
      country: 'United States',
      isDefault: false,
    });
  };

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-12 sm:px-8 lg:py-16">
      <Breadcrumbs items={[{label: 'My Account'}]} className="mb-6" />
      {/* Account Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DDD3] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
            Client Portal
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513]">
            Welcome, {(customerProfile?.displayName || user.displayName || 'Client').split(' ')[0]}
          </h1>
          <p className="mt-1 text-xs text-[#59544C]">{user.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="inline-flex items-center gap-2 border border-[#1E4638] bg-[#1E4638] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2]"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Open Admin Dashboard</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-2 border border-[#CFC8BA] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:border-[#161513]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-[#E2DDD3] pb-4">
        {[
          {id: 'profile', label: 'Profile', icon: UserIcon},
          {id: 'orders', label: `Orders (${customerOrders.length})`, icon: Package},
          {id: 'addresses', label: `Addresses (${customerAddresses.length})`, icon: MapPin},
          {id: 'wishlist', label: `Wishlist (${wishlistedProducts.length})`, icon: Heart},
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 border px-4 py-2.5 text-xs font-medium uppercase tracking-[0.1em] ${
                active
                  ? 'border-[#161513] bg-[#161513] text-[#F8F6F2]'
                  : 'border-[#CFC8BA] bg-white text-[#59544C] hover:text-[#161513]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="max-w-lg border border-[#E2DDD3] bg-white p-6 space-y-4">
            <h2 className="font-serif text-2xl font-medium text-[#161513]">Personal Information</h2>
            <div>
              <label className="block text-xs text-[#59544C]">Display Name</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#59544C]">Account Email</label>
              <input
                type="email"
                disabled
                value={user.email || ''}
                className="mt-1 h-10 w-full border border-[#E2DDD3] bg-[#EFECE4] px-3 text-sm text-[#59544C]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#59544C]">Contact Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 212 555 0199"
                className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm focus:border-[#161513] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638]"
            >
              {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        )}

        {activeTab === 'orders' && (
          <div className="space-y-4">
            {customerOrders.length === 0 ? (
              <div className="border border-[#E2DDD3] bg-white p-12 text-center">
                <Package className="mx-auto h-10 w-10 text-[#CFC8BA]" />
                <p className="mt-4 font-serif text-2xl text-[#161513]">No orders yet</p>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="mt-5 bg-[#161513] px-6 py-2.5 text-xs uppercase tracking-[0.12em] text-[#F8F6F2]"
                >
                  Explore Catalog
                </button>
              </div>
            ) : (
              customerOrders.map((ord) => (
                <div key={ord.id} className="border border-[#E2DDD3] bg-white p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFECE4] pb-4">
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#161513]">
                        {ord.orderNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-[#59544C]">
                        Placed {formatTimestamp(ord.createdAt)} · {ord.deliveryMethod.toUpperCase()} Courier ·{' '}
                        {ord.paymentProvider === 'pay_on_delivery'
                          ? 'Studio Invoice / Pay on Delivery'
                          : 'Stripe Checkout'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span
                        className={`border px-2.5 py-1 font-mono uppercase ${
                          ord.paymentStatus === 'paid'
                            ? 'border-[#16A34A] text-[#16A34A]'
                            : ord.paymentStatus === 'failed'
                            ? 'border-[#DC2626] text-[#DC2626]'
                            : 'border-[#D97706] text-[#D97706]'
                        }`}
                      >
                        {ord.paymentStatus.replace('_', ' ')}
                      </span>
                      <span className="border border-[#CFC8BA] px-2.5 py-1 font-mono uppercase text-[#161513]">
                        {ord.fulfillmentStatus}
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#161513]">
                        {formatMoneyExact(ord.totalCents)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-sm">
                    {ord.items.map((item) => (
                      <div key={`${item.productId}-${item.variantId}`} className="flex justify-between">
                        <span className="text-[#161513]">
                          {item.title} ({item.variantLabel}) × {item.quantity}
                        </span>
                        <span className="font-mono tabular-nums text-[#59544C]">
                          {formatMoneyExact(item.priceCents * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFECE4] pt-4">
                    <span className="font-mono text-xs text-[#59544C]">
                      {ord.trackingNumber
                        ? `Carrier Tracking: ${ord.trackingNumber}`
                        : 'Awaiting courier scan'}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/track-order?order=${encodeURIComponent(ord.orderNumber)}`,
                          )
                        }
                        className="border border-[#161513] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#161513] hover:bg-[#EFECE4]"
                      >
                        Track Shipment
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/order-confirmation?order_id=${encodeURIComponent(ord.id)}`,
                          )
                        }
                        className="border border-[#CFC8BA] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[#59544C] hover:border-[#161513] hover:text-[#161513]"
                      >
                        View Receipt
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'addresses' && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-serif text-2xl font-medium text-[#161513]">Saved Delivery Addresses</h2>
              <button
                type="button"
                onClick={() => setShowAddrForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 bg-[#161513] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Address</span>
              </button>
            </div>

            {showAddrForm && (
              <form onSubmit={handleAddAddress} className="mb-8 grid grid-cols-1 gap-4 border border-[#CFC8BA] bg-white p-6 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-[#59544C]">Address Label</label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({...addrForm, label: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Recipient Name</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={120}
                    value={addrForm.fullName}
                    onChange={(e) => setAddrForm({...addrForm, fullName: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Phone</label>
                  <input
                    type="tel"
                    required
                    maxLength={40}
                    value={addrForm.phone}
                    onChange={(e) => setAddrForm({...addrForm, phone: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Country</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={addrForm.country}
                    onChange={(e) => setAddrForm({...addrForm, country: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#59544C]">Street Line 1</label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={180}
                    value={addrForm.line1}
                    onChange={(e) => setAddrForm({...addrForm, line1: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">City</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({...addrForm, city: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Postal Code</label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={30}
                    value={addrForm.postalCode}
                    onChange={(e) => setAddrForm({...addrForm, postalCode: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex items-center justify-between pt-2">
                  <label className="flex items-center gap-2 text-xs text-[#161513]">
                    <input
                      type="checkbox"
                      checked={addrForm.isDefault}
                      onChange={(e) => setAddrForm({...addrForm, isDefault: e.target.checked})}
                    />
                    <span>Set as default shipping address</span>
                  </label>
                  <button
                    type="submit"
                    className="bg-[#161513] px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[#F8F6F2]"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {customerAddresses.map((addr) => (
                <div key={addr.id} className="border border-[#E2DDD3] bg-white p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8B5E34]">
                        {addr.label} {addr.isDefault ? '· Default' : ''}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#161513]">{addr.fullName}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void deleteCustomerAddress(addr.id)}
                      aria-label="Delete address"
                      className="text-[#8B8478] hover:text-[#B91C1C]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-[#59544C]">{addr.line1}</p>
                  {addr.line2 && <p className="text-xs text-[#59544C]">{addr.line2}</p>}
                  <p className="text-xs text-[#59544C]">
                    {addr.city}, {addr.postalCode} · {addr.country}
                  </p>
                  <p className="mt-2 font-mono text-xs text-[#8B8478]">{addr.phone}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div>
            {wishlistedProducts.length === 0 ? (
              <div className="border border-[#E2DDD3] bg-white p-12 text-center">
                <Heart className="mx-auto h-10 w-10 text-[#CFC8BA]" />
                <p className="mt-4 font-serif text-2xl text-[#161513]">No saved items yet</p>
                <button
                  type="button"
                  onClick={() => navigate('/shop')}
                  className="mt-5 bg-[#161513] px-6 py-2.5 text-xs uppercase tracking-[0.12em] text-[#F8F6F2]"
                >
                  Browse Editions
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
