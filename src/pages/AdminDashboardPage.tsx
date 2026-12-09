import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Edit3,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import {PopupBlockedRecovery} from '../components/PopupBlockedRecovery';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {
  ASSET_ACOUSTIC,
  ASSET_CERAMIC,
  ASSET_HERO,
  ASSET_LAMP,
  ASSET_LEATHER,
  ASSET_THROW,
  STORE_CATEGORIES,
  STORE_COLLECTIONS,
} from '../data/catalogData';
import type {ProductVariant, StoreCoupon, StoreOrder, StoreProduct, StoreSettings} from '../types/store';
import {formatMoney, formatMoneyExact, formatTimestamp, slugifyText} from '../utils/currency';
import {compressProductImageFile} from '../utils/imageCompressor';

type AdminTab =
  | 'overview'
  | 'products'
  | 'orders'
  | 'coupons'
  | 'cms'
  | 'reviews'
  | 'inbox';

export function AdminDashboardPage() {
  const {
    user,
    authReady,
    isAdmin,
    popupBlockedNotice,
    signInWithGoogle,
    signOutUser,
    navigate,
    settings,
    allProductsAdmin,
    adminOrders,
    adminCoupons,
    adminReviews,
    adminSubscribers,
    adminTickets,
    seedInitialCatalogIfEmpty,
    saveStoreProduct,
    deleteStoreProduct,
    saveStoreSettings,
    updateOrderStatus,
    saveCoupon,
    deleteCoupon,
    moderateReview,
    deleteReview,
    updateSupportTicket,
    deleteSubscriber,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>('overview');
  const seededOnceRef = useRef(false);

  // Auto-seed initial catalog/settings/coupons into Firestore when admin opens dashboard cleanly
  useEffect(() => {
    if (isAdmin && !seededOnceRef.current) {
      seededOnceRef.current = true;
      void seedInitialCatalogIfEmpty();
    }
  }, [isAdmin, seedInitialCatalogIfEmpty]);

  // Product Editor state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodFormOpen, setProdFormOpen] = useState(false);
  const [prodTitle, setProdTitle] = useState('');
  const [prodSku, setProdSku] = useState('');
  const [prodCategory, setProdCategory] = useState('Audio & Objects');
  const [prodCollection, setProdCollection] = useState('Sound & Architecture');
  const [prodPriceDollars, setProdPriceDollars] = useState('420');
  const [prodCompareDollars, setProdCompareDollars] = useState('0');
  const [prodShortDesc, setProdShortDesc] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodMaterials, setProdMaterials] = useState('');
  const [prodDimensions, setProdDimensions] = useState('');
  const [prodBadge, setProdBadge] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([ASSET_ACOUSTIC]);
  const [prodVariants, setProdVariants] = useState<ProductVariant[]>([
    {id: 'v-default', name: 'Studio Finish', colorHex: '#8B5E34', size: 'Standard', stock: 10},
  ]);
  const [prodNewArrival, setProdNewArrival] = useState(true);
  const [prodBestSeller, setProdBestSeller] = useState(false);
  const [prodPublished, setProdPublished] = useState(true);
  const [prodUploading, setProdUploading] = useState(false);

  // Order Edit state
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});

  // Coupon Form state
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percent' | 'fixed'>('percent');
  const [couponValue, setCouponValue] = useState('15');
  const [couponMinDollars, setCouponMinDollars] = useState('150');
  const [couponDesc, setCouponDesc] = useState('');

  // Settings CMS Draft
  const [cmsDraft, setCmsDraft] = useState<StoreSettings>(settings);
  useEffect(() => {
    setCmsDraft(settings);
  }, [settings]);

  // Support ticket notes draft
  const [ticketNotes, setTicketNotes] = useState<Record<string, string>>({});

  // Analytics computed strictly from real Firestore state
  const analytics = useMemo(() => {
    const paidOrders = adminOrders.filter((o) => o.paymentStatus === 'paid');
    const revenueCents = paidOrders.reduce((sum, o) => sum + o.totalCents, 0);
    const lowStock = allProductsAdmin.filter((p) => p.totalStock <= 8);

    const byCategory = STORE_CATEGORIES.filter((c) => c !== 'All').map((cat) => {
      const catProducts = allProductsAdmin.filter((p) => p.category === cat);
      const units = catProducts.reduce((s, p) => s + p.salesCount, 0);
      return {category: cat, units, count: catProducts.length};
    });
    const maxUnits = Math.max(1, ...byCategory.map((b) => b.units));

    return {
      revenueCents,
      totalOrders: adminOrders.length,
      paidCount: paidOrders.length,
      pendingOrders: adminOrders.filter((o) => o.fulfillmentStatus === 'processing').length,
      lowStock,
      byCategory,
      maxUnits,
    };
  }, [adminOrders, allProductsAdmin]);

  if (!authReady) {
    return (
      <div className="mx-auto max-w-[1000px] px-5 py-20 text-center text-sm text-[#59544C]">
        Verifying administrator session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[500px] px-5 py-20">
        <div className="border border-[#CFC8BA] bg-white p-8 text-center">
          <LayoutDashboard className="mx-auto h-10 w-10 text-[#1E4638]" />
          <h1 className="mt-4 font-serif text-3xl font-medium text-[#161513]">
            Store Administration
          </h1>
          <p className="mt-2 text-sm text-[#59544C]">
            Sign in with your authorized store owner Google account (<span className="font-mono text-xs">solmonix.tech@gmail.com</span>) to manage inventory, orders, coupons, and storefront campaigns.
          </p>
          <button
            type="button"
            onClick={() => {
              void signInWithGoogle({redirectTo: '/admin'}).catch(() => {});
            }}
            className="mt-6 w-full bg-[#161513] py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
          >
            Sign In with Google
          </button>
          {popupBlockedNotice && (
            <PopupBlockedRecovery authOptions={{redirectTo: '/admin'}} className="mt-5" />
          )}
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-[540px] px-5 py-20">
        <div className="border border-[#DC2626]/40 bg-white p-8 text-center">
          <AlertTriangle className="mx-auto h-10 w-10 text-[#DC2626]" />
          <h1 className="mt-4 font-serif text-3xl font-medium text-[#161513]">
            Administrator Access Required
          </h1>
          <p className="mt-2 text-sm text-[#59544C]">
            Signed in as <span className="font-mono text-xs">{user.email}</span>, which is registered as a customer account rather than store admin.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                void signInWithGoogle({redirectTo: '/admin'}).catch(() => {});
              }}
              className="bg-[#161513] px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[#F8F6F2]"
            >
              Switch Google Account
            </button>
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="border border-[#CFC8BA] px-5 py-2.5 text-xs uppercase tracking-[0.12em] text-[#161513]"
            >
              Customer Account
            </button>
          </div>
          {popupBlockedNotice && (
            <PopupBlockedRecovery authOptions={{redirectTo: '/admin'}} className="mt-5" />
          )}
        </div>
      </div>
    );
  }

  const openNewProductForm = () => {
    setEditingId(null);
    setProdTitle('');
    setProdSku(`VY-OBJ-${String(allProductsAdmin.length + 1).padStart(2, '0')}`);
    setProdCategory('Audio & Objects');
    setProdCollection('Sound & Architecture');
    setProdPriceDollars('320');
    setProdCompareDollars('0');
    setProdShortDesc('');
    setProdDesc('');
    setProdMaterials('');
    setProdDimensions('');
    setProdBadge('Edition 04');
    setProdImages([ASSET_ACOUSTIC]);
    setProdVariants([
      {id: `v-${Date.now()}`, name: 'Natural Finish', colorHex: '#8B5E34', size: 'Standard', stock: 12},
    ]);
    setProdNewArrival(true);
    setProdBestSeller(false);
    setProdPublished(true);
    setProdFormOpen(true);
  };

  const openEditProductForm = (p: StoreProduct) => {
    setEditingId(p.id);
    setProdTitle(p.title);
    setProdSku(p.sku);
    setProdCategory(p.category);
    setProdCollection(p.collection);
    setProdPriceDollars(String(Math.round(p.priceCents / 100)));
    setProdCompareDollars(String(Math.round((p.compareAtCents || 0) / 100)));
    setProdShortDesc(p.shortDesc);
    setProdDesc(p.description);
    setProdMaterials(p.materials);
    setProdDimensions(p.dimensions);
    setProdBadge(p.badge);
    setProdImages(p.images.length > 0 ? p.images : [ASSET_ACOUSTIC]);
    setProdVariants(p.variants);
    setProdNewArrival(p.newArrival);
    setProdBestSeller(p.bestSeller);
    setProdPublished(p.published);
    setProdFormOpen(true);
  };

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setProdUploading(true);
    try {
      const compressed = await compressProductImageFile(file);
      setProdImages((prev) => [compressed.dataUrl, ...prev].slice(0, 4));
      showToast('Studio image compressed and attached');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to process image upload.');
    } finally {
      setProdUploading(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (prodTitle.trim().length < 2 || prodSku.trim().length < 2) {
      showToast('Product title and SKU must each be at least 2 characters.');
      return;
    }
    const id = editingId || `prod-${slugifyText(prodTitle)}-${Date.now().toString().slice(-4)}`;
    const priceCents = Math.max(100, Math.round(Number(prodPriceDollars || 0) * 100));
    const compareAtCents = Math.max(0, Math.round(Number(prodCompareDollars || 0) * 100));
    const totalStock = prodVariants.reduce((sum, v) => sum + Math.max(0, Number(v.stock || 0)), 0);

    try {
      await saveStoreProduct(
        {
          id,
          slug: slugifyText(prodTitle) || id,
          sku: prodSku.trim().slice(0, 40),
          title: prodTitle.trim().slice(0, 140),
          category: prodCategory,
          collection: prodCollection,
          priceCents,
          compareAtCents,
          shortDesc: prodShortDesc.trim().slice(0, 260),
          description: prodDesc.trim().slice(0, 3000),
          materials: prodMaterials.trim().slice(0, 500),
          dimensions: prodDimensions.trim().slice(0, 300),
          images: prodImages.length > 0 ? prodImages : [ASSET_ACOUSTIC],
          variants: prodVariants,
          totalStock,
          badge: prodBadge.trim().slice(0, 40),
          newArrival: prodNewArrival,
          bestSeller: prodBestSeller,
          published: prodPublished,
          salesCount: editingId
            ? allProductsAdmin.find((p) => p.id === editingId)?.salesCount || 0
            : 0,
        },
        !editingId,
      );
      setProdFormOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save product.');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCode = couponCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
    if (cleanedCode.length < 2) {
      showToast('Coupon code must contain at least 2 alphanumeric characters.');
      return;
    }
    const rawVal = Number(couponValue || 0);
    try {
      await saveCoupon({
        code: cleanedCode.slice(0, 40),
        type: couponType,
        value: couponType === 'percent' ? Math.min(90, Math.max(1, rawVal)) : Math.max(100, rawVal * 100),
        minSubtotalCents: Math.max(0, Math.round(Number(couponMinDollars || 0) * 100)),
        active: true,
        description: couponDesc.trim().slice(0, 200) || 'Promotional storefront discount',
      });
      setCouponCode('');
      setCouponDesc('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save coupon.');
    }
  };

  const handleSaveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveStoreSettings(cmsDraft);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save storefront settings.');
    }
  };

  return (
    <div className="min-h-[82vh] bg-[#F4F2ED]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* 250px Sidebar Navigation */}
        <aside className="w-full shrink-0 border-b border-[#E2DDD3] bg-white p-5 lg:w-[250px] lg:border-b-0 lg:border-r">
          <div className="border-b border-[#EFECE4] pb-4">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#8B5E34]">
              Workspace Console
            </p>
            <p className="mt-1 font-serif text-xl font-semibold text-[#161513]">
              Store Admin
            </p>
            <p className="mt-0.5 truncate font-mono text-[11px] text-[#59544C]">{user.email}</p>
          </div>

          <nav className="mt-4 flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {[
              {id: 'overview', label: 'Overview', icon: BarChart3},
              {id: 'products', label: 'Products & Stock', icon: ShoppingBag},
              {id: 'orders', label: `Orders (${adminOrders.length})`, icon: Package},
              {id: 'coupons', label: 'Promo Coupons', icon: Tag},
              {id: 'cms', label: 'Storefront CMS', icon: Settings},
              {id: 'reviews', label: `Reviews (${adminReviews.length})`, icon: Star},
              {id: 'inbox', label: `Inbox & List (${adminTickets.length})`, icon: Mail},
            ].map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id as AdminTab)}
                  className={`flex shrink-0 items-center gap-2.5 px-3 py-2.5 text-left text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#161513] text-[#F8F6F2]'
                      : 'text-[#59544C] hover:bg-[#EFECE4] hover:text-[#161513]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 hidden border-t border-[#EFECE4] pt-4 lg:block">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="flex w-full items-center gap-2 px-3 py-2 text-xs text-[#59544C] hover:text-[#DC2626]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Admin Canvas */}
        <main className="flex-1 p-5 sm:p-8">
          {/* Top Breadcrumb Contract */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#E2DDD3] pb-4">
            <p className="font-mono text-xs text-[#59544C]">
              VEYORA / Admin / <span className="uppercase text-[#161513]">{tab}</span>
            </p>
            <div className="flex items-center gap-2">
              {tab === 'products' && (
                <>
                  <button
                    type="button"
                    onClick={() => void seedInitialCatalogIfEmpty()}
                    className="border border-[#CFC8BA] bg-white px-3.5 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:border-[#161513] whitespace-nowrap"
                  >
                    Sync Default Catalog
                  </button>
                  <button
                    type="button"
                    onClick={openNewProductForm}
                    className="inline-flex items-center gap-1.5 bg-[#161513] px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638] whitespace-nowrap"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Product</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="border border-[#CFC8BA] bg-white px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:border-[#161513] whitespace-nowrap"
              >
                View Live Store
              </button>
            </div>
          </div>

          {/* 1. OVERVIEW & ANALYTICS */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="border border-[#E2DDD3] bg-white p-5">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#59544C]">
                    Settled Revenue
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#161513]">
                    {formatMoneyExact(analytics.revenueCents)}
                  </p>
                  <p className="mt-1 text-xs text-[#16A34A]">
                    {analytics.paidCount} paid orders
                  </p>
                </div>

                <div className="border border-[#E2DDD3] bg-white p-5">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#59544C]">
                    Orders Pending Dispatch
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#161513]">
                    {analytics.pendingOrders}
                  </p>
                  <p className="mt-1 text-xs text-[#59544C]">
                    {analytics.totalOrders} total recorded orders
                  </p>
                </div>

                <div className="border border-[#E2DDD3] bg-white p-5">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#59544C]">
                    Active Catalog SKUs
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#161513]">
                    {allProductsAdmin.length}
                  </p>
                  <p className="mt-1 text-xs text-[#D97706]">
                    {analytics.lowStock.length} low-stock alert{analytics.lowStock.length === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="border border-[#E2DDD3] bg-white p-5">
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#59544C]">
                    Subscribers & Support
                  </p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#161513]">
                    {adminSubscribers.length}
                  </p>
                  <p className="mt-1 text-xs text-[#59544C]">
                    {adminTickets.filter((t) => t.status === 'new').length} open support tickets
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Category Performance SVG Bar Chart */}
                <div className="border border-[#E2DDD3] bg-white p-6 lg:col-span-7">
                  <h2 className="font-serif text-2xl font-medium text-[#161513]">
                    Edition Volume by Category
                  </h2>
                  <p className="mt-1 text-xs text-[#59544C]">
                    Cumulative catalog sales units across VEYORA disciplines.
                  </p>
                  <div className="mt-6 space-y-4">
                    {analytics.byCategory.map((row) => {
                      const pct = Math.round((row.units / analytics.maxUnits) * 100);
                      return (
                        <div key={row.category}>
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-[#161513]">
                              {row.category} ({row.count} SKUs)
                            </span>
                            <span className="font-mono tabular-nums text-[#59544C]">
                              {row.units} units
                            </span>
                          </div>
                          <div className="mt-1.5 h-2.5 w-full bg-[#EFECE4]">
                            <div
                              className="h-2.5 bg-[#1E4638]"
                              style={{width: `${Math.max(4, pct)}%`}}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Low Stock Alerts */}
                <div className="border border-[#E2DDD3] bg-white p-6 lg:col-span-5">
                  <h2 className="font-serif text-2xl font-medium text-[#161513]">
                    Low-Stock Inventory Watch
                  </h2>
                  <p className="mt-1 text-xs text-[#59544C]">
                    Objects with 8 or fewer total pieces remaining across finishes.
                  </p>
                  {analytics.lowStock.length === 0 ? (
                    <p className="mt-6 text-xs text-[#16A34A]">All catalog SKUs are comfortably stocked.</p>
                  ) : (
                    <ul className="mt-5 divide-y divide-[#EFECE4]">
                      {analytics.lowStock.map((p) => (
                        <li key={p.id} className="flex items-center justify-between py-3 text-xs">
                          <div>
                            <p className="font-semibold text-[#161513]">{p.title}</p>
                            <p className="font-mono text-[11px] text-[#8B8478]">{p.sku}</p>
                          </div>
                          <span
                            className={`border px-2 py-0.5 font-mono tabular-nums ${
                              p.totalStock === 0
                                ? 'border-[#DC2626] text-[#DC2626]'
                                : 'border-[#D97706] text-[#D97706]'
                            }`}
                          >
                            {p.totalStock} left
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. PRODUCTS & INVENTORY CRUD */}
          {tab === 'products' && (
            <div className="space-y-6">
              {prodFormOpen && (
                <form
                  onSubmit={handleSaveProduct}
                  className="border border-[#161513] bg-white p-6 space-y-5"
                >
                  <div className="flex items-center justify-between border-b border-[#EFECE4] pb-3">
                    <h2 className="font-serif text-2xl font-medium text-[#161513]">
                      {editingId ? 'Edit Product' : 'Create Catalog Product'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setProdFormOpen(false)}
                      className="text-xs text-[#59544C] underline"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#59544C]">Product Title</label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={140}
                        value={prodTitle}
                        onChange={(e) => setProdTitle(e.target.value)}
                        className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#59544C]">SKU</label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={40}
                        value={prodSku}
                        onChange={(e) => setProdSku(e.target.value)}
                        className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#59544C]">Category</label>
                      <select
                        value={prodCategory}
                        onChange={(e) => setProdCategory(e.target.value)}
                        className="mt-1 h-10 w-full border border-[#CFC8BA] bg-white px-3 text-sm"
                      >
                        {STORE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#59544C]">Collection</label>
                      <select
                        value={prodCollection}
                        onChange={(e) => setProdCollection(e.target.value)}
                        className="mt-1 h-10 w-full border border-[#CFC8BA] bg-white px-3 text-sm"
                      >
                        {STORE_COLLECTIONS.map((col) => (
                          <option key={col.id} value={col.name}>
                            {col.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-[#59544C]">Price (USD)</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={prodPriceDollars}
                        onChange={(e) => setProdPriceDollars(e.target.value)}
                        className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#59544C]">Compare-At Price (USD, 0 = none)</label>
                      <input
                        type="number"
                        min={0}
                        value={prodCompareDollars}
                        onChange={(e) => setProdCompareDollars(e.target.value)}
                        className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#59544C]">Editorial Tag (Max 1)</label>
                      <input
                        type="text"
                        value={prodBadge}
                        onChange={(e) => setProdBadge(e.target.value)}
                        placeholder="Edition 04"
                        className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#59544C]">Dimensions / Specs</label>
                      <input
                        type="text"
                        value={prodDimensions}
                        onChange={(e) => setProdDimensions(e.target.value)}
                        className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-xs"
                      />
                    </div>
                    <div className="sm:col-span-3">
                      <label className="block text-xs text-[#59544C]">Short Summary</label>
                      <input
                        type="text"
                        required
                        value={prodShortDesc}
                        onChange={(e) => setProdShortDesc(e.target.value)}
                        className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#59544C]">Full Description</label>
                      <textarea
                        rows={3}
                        required
                        value={prodDesc}
                        onChange={(e) => setProdDesc(e.target.value)}
                        className="mt-1 w-full border border-[#CFC8BA] p-3 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#59544C]">Materials</label>
                      <textarea
                        rows={3}
                        value={prodMaterials}
                        onChange={(e) => setProdMaterials(e.target.value)}
                        className="mt-1 w-full border border-[#CFC8BA] p-3 text-sm"
                      />
                    </div>
                  </div>

                  {/* Variants & Stock */}
                  <div className="border-t border-[#EFECE4] pt-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#161513]">
                        Finish Variants & Stock
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setProdVariants((prev) => [
                            ...prev,
                            {
                              id: `v-${Date.now()}`,
                              name: 'New Finish',
                              colorHex: '#59544C',
                              size: 'Standard',
                              stock: 5,
                            },
                          ])
                        }
                        className="text-xs font-medium text-[#1E4638] underline"
                      >
                        + Add Variant
                      </button>
                    </div>
                    <div className="mt-3 space-y-2">
                      {prodVariants.map((v, idx) => (
                        <div key={v.id} className="grid grid-cols-12 items-center gap-2">
                          <input
                            type="text"
                            value={v.name}
                            onChange={(e) => {
                              const next = [...prodVariants];
                              next[idx] = {...v, name: e.target.value};
                              setProdVariants(next);
                            }}
                            placeholder="Finish Name"
                            className="col-span-5 h-9 border border-[#CFC8BA] px-2.5 text-xs"
                          />
                          <input
                            type="text"
                            value={v.size}
                            onChange={(e) => {
                              const next = [...prodVariants];
                              next[idx] = {...v, size: e.target.value};
                              setProdVariants(next);
                            }}
                            placeholder="Size"
                            className="col-span-3 h-9 border border-[#CFC8BA] px-2.5 text-xs"
                          />
                          <input
                            type="color"
                            value={v.colorHex}
                            onChange={(e) => {
                              const next = [...prodVariants];
                              next[idx] = {...v, colorHex: e.target.value};
                              setProdVariants(next);
                            }}
                            className="col-span-1 h-9 w-full border border-[#CFC8BA]"
                          />
                          <input
                            type="number"
                            min={0}
                            value={v.stock}
                            onChange={(e) => {
                              const next = [...prodVariants];
                              next[idx] = {...v, stock: Number(e.target.value)};
                              setProdVariants(next);
                            }}
                            placeholder="Stock"
                            className="col-span-2 h-9 border border-[#CFC8BA] px-2.5 font-mono text-xs"
                          />
                          {prodVariants.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setProdVariants((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="col-span-1 text-[#B91C1C]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Photography Upload / Preset Selection */}
                  <div className="border-t border-[#EFECE4] pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#161513]">
                        Studio Imagery ({prodImages.length}/4)
                      </p>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 border border-[#161513] px-3 py-1.5 text-xs font-medium text-[#161513] hover:bg-[#EFECE4]">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{prodUploading ? 'Compressing...' : 'Upload Product Photo'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductImageUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3">
                      {prodImages.map((img, idx) => (
                        <div key={idx} className="relative h-20 w-24 border border-[#CFC8BA]">
                          <StudioImage src={img} alt="Product preview" containerClassName="h-full w-full" />
                          {prodImages.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setProdImages((prev) => prev.filter((_, i) => i !== idx))
                              }
                              className="absolute right-1 top-1 bg-[#161513] px-1.5 text-[10px] text-white"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-[#59544C]">Add Studio Preset:</span>
                      {[
                        {label: 'Acoustic', src: ASSET_ACOUSTIC},
                        {label: 'Leather', src: ASSET_LEATHER},
                        {label: 'Ceramic', src: ASSET_CERAMIC},
                        {label: 'Lighting', src: ASSET_LAMP},
                        {label: 'Textile', src: ASSET_THROW},
                        {label: 'Gallery', src: ASSET_HERO},
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() =>
                            setProdImages((prev) =>
                              prev.includes(preset.src)
                                ? prev
                                : [...prev, preset.src].slice(0, 4),
                            )
                          }
                          className="border border-[#CFC8BA] bg-[#F8F6F2] px-2.5 py-1 text-[11px] text-[#161513] hover:border-[#161513]"
                        >
                          + {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Flags & Submit */}
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EFECE4] pt-4">
                    <div className="flex flex-wrap gap-5 text-xs">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={prodPublished}
                          onChange={(e) => setProdPublished(e.target.checked)}
                        />
                        <span>Published on Storefront</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={prodNewArrival}
                          onChange={(e) => setProdNewArrival(e.target.checked)}
                        />
                        <span>New Arrival</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={prodBestSeller}
                          onChange={(e) => setProdBestSeller(e.target.checked)}
                        />
                        <span>Best Seller</span>
                      </label>
                    </div>
                    <button
                      type="submit"
                      className="bg-[#161513] px-6 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638]"
                    >
                      {editingId ? 'Save Product Changes' : 'Publish to Catalog'}
                    </button>
                  </div>
                </form>
              )}

              {/* High-Density Product Table */}
              <div className="overflow-x-auto border border-[#E2DDD3] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2DDD3] bg-[#F8F6F2] text-[11px] uppercase tracking-[0.12em] text-[#59544C]">
                    <tr>
                      <th className="px-4 py-3">Object</th>
                      <th className="px-4 py-3">SKU</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3 text-right">Price</th>
                      <th className="px-4 py-3 text-right">Stock</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFECE4]">
                    {allProductsAdmin.map((p) => (
                      <tr key={p.id} className="hover:bg-[#FAF8F5]">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <StudioImage
                              src={p.images[0] || ''}
                              alt={p.title}
                              containerClassName="h-10 w-12 shrink-0 border border-[#E2DDD3]"
                            />
                            <span className="font-semibold text-[#161513]">{p.title}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[#59544C]">{p.sku}</td>
                        <td className="px-4 py-3 text-[#59544C]">{p.category}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-[#161513]">
                          {formatMoney(p.priceCents)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-[#161513]">
                          {p.totalStock}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`font-mono text-[11px] uppercase ${
                              p.published ? 'text-[#16A34A]' : 'text-[#D97706]'
                            }`}
                          >
                            {p.published ? 'Live' : 'Draft'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditProductForm(p)}
                              className="text-[#161513] hover:text-[#8B5E34]"
                              aria-label={`Edit ${p.title}`}
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void deleteStoreProduct(p.id)}
                              className="text-[#8B8478] hover:text-[#DC2626]"
                              aria-label={`Delete ${p.title}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. ORDERS MANAGEMENT */}
          {tab === 'orders' && (
            <div className="space-y-4">
              {adminOrders.length === 0 ? (
                <div className="border border-[#E2DDD3] bg-white p-12 text-center text-sm text-[#59544C]">
                  No customer orders recorded yet. Orders submitted at checkout will appear here immediately.
                </div>
              ) : (
                adminOrders.map((ord) => (
                  <div key={ord.id} className="border border-[#E2DDD3] bg-white p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFECE4] pb-4">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#161513]">
                          {ord.orderNumber} · {ord.customerName}
                        </p>
                        <p className="text-xs text-[#59544C]">
                          {ord.customerEmail} · {formatTimestamp(ord.createdAt)} ·{' '}
                          {ord.shippingAddress.line1}, {ord.shippingAddress.city},{' '}
                          {ord.shippingAddress.country}
                        </p>
                      </div>
                      <span className="font-mono text-base font-semibold tabular-nums text-[#161513]">
                        {formatMoneyExact(ord.totalCents)}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="space-y-1 text-xs text-[#59544C]">
                        {ord.items.map((item) => (
                          <p key={`${item.productId}-${item.variantId}`}>
                            {item.quantity} × {item.title} ({item.variantLabel})
                          </p>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span className="border border-[#E2DDD3] bg-[#F8F6F2] px-2.5 py-1 font-mono text-[11px] text-[#59544C]">
                          {ord.paymentProvider === 'pay_on_delivery' ? 'Studio Invoice / COD' : 'Stripe'}
                        </span>

                        <select
                          value={ord.paymentStatus}
                          onChange={(e) =>
                            void updateOrderStatus(ord.id, {
                              paymentStatus: e.target.value as StoreOrder['paymentStatus'],
                            })
                          }
                          aria-label="Payment status"
                          className="h-9 border border-[#CFC8BA] bg-white px-2.5 text-xs"
                        >
                          <option value="pending_payment">Payment: Pending</option>
                          <option value="paid">Payment: Paid</option>
                          <option value="failed">Payment: Failed</option>
                        </select>

                        <select
                          value={ord.fulfillmentStatus}
                          onChange={(e) =>
                            void updateOrderStatus(ord.id, {
                              fulfillmentStatus: e.target.value as StoreOrder['fulfillmentStatus'],
                            })
                          }
                          aria-label="Fulfillment status"
                          className="h-9 border border-[#CFC8BA] bg-white px-2.5 text-xs"
                        >
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>

                        <input
                          type="text"
                          value={trackingDrafts[ord.id] ?? ord.trackingNumber}
                          onChange={(e) =>
                            setTrackingDrafts((prev) => ({...prev, [ord.id]: e.target.value}))
                          }
                          placeholder="Tracking #..."
                          className="h-9 w-36 border border-[#CFC8BA] px-2.5 font-mono text-xs"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            void updateOrderStatus(ord.id, {
                              trackingNumber: trackingDrafts[ord.id] ?? ord.trackingNumber,
                            })
                          }
                          className="h-9 bg-[#161513] px-3 text-xs uppercase tracking-[0.1em] text-[#F8F6F2]"
                        >
                          Save Tracking
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 4. PROMO COUPONS */}
          {tab === 'coupons' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleCreateCoupon}
                className="border border-[#E2DDD3] bg-white p-6 space-y-4 lg:col-span-5"
              >
                <h2 className="font-serif text-2xl font-medium text-[#161513]">Create Promo Code</h2>
                <div>
                  <label className="block text-xs text-[#59544C]">Coupon Code</label>
                  <input
                    type="text"
                    required
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="SUMMER15"
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm uppercase"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#59544C]">Discount Type</label>
                    <select
                      value={couponType}
                      onChange={(e) => setCouponType(e.target.value as StoreCoupon['type'])}
                      className="mt-1 h-10 w-full border border-[#CFC8BA] bg-white px-3 text-sm"
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="fixed">Fixed USD ($)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-[#59544C]">
                      {couponType === 'percent' ? 'Percent Off' : 'Dollars Off'}
                    </label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={couponValue}
                      onChange={(e) => setCouponValue(e.target.value)}
                      className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Minimum Order Subtotal (USD)</label>
                  <input
                    type="number"
                    min={0}
                    value={couponMinDollars}
                    onChange={(e) => setCouponMinDollars(e.target.value)}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Description</label>
                  <input
                    type="text"
                    value={couponDesc}
                    onChange={(e) => setCouponDesc(e.target.value)}
                    placeholder="15% off seasonal lighting"
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#161513] py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
                >
                  Save Promo Code
                </button>
              </form>

              <div className="border border-[#E2DDD3] bg-white p-6 lg:col-span-7">
                <h2 className="font-serif text-2xl font-medium text-[#161513]">Active Store Coupons</h2>
                <div className="mt-4 divide-y divide-[#EFECE4]">
                  {adminCoupons.map((c) => (
                    <div key={c.id} className="flex items-center justify-between py-3.5 text-xs">
                      <div>
                        <p className="font-mono text-sm font-semibold text-[#161513]">{c.code}</p>
                        <p className="mt-0.5 text-[#59544C]">
                          {c.type === 'percent' ? `${c.value}% off` : `${formatMoney(c.value)} off`} · Min{' '}
                          {formatMoney(c.minSubtotalCents)} · {c.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteCoupon(c.id)}
                        className="text-[#8B8478] hover:text-[#DC2626]"
                        aria-label={`Delete ${c.code}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. STOREFRONT CMS */}
          {tab === 'cms' && (
            <form onSubmit={handleSaveCms} className="max-w-3xl border border-[#E2DDD3] bg-white p-6 space-y-5">
              <h2 className="font-serif text-2xl font-medium text-[#161513]">
                Storefront Banners & Shipping Configuration
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label className="block text-xs text-[#59544C]">Announcement Bar Text</label>
                    <input
                      type="text"
                      value={cmsDraft.announcementText}
                      onChange={(e) => setCmsDraft({...cmsDraft, announcementText: e.target.value})}
                      className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                    />
                  </div>
                  <label className="flex h-10 items-center gap-2 border border-[#CFC8BA] px-3 text-xs text-[#161513]">
                    <input
                      type="checkbox"
                      checked={cmsDraft.announcementVisible}
                      onChange={(e) =>
                        setCmsDraft({...cmsDraft, announcementVisible: e.target.checked})
                      }
                    />
                    <span>Show Announcement Bar</span>
                  </label>
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Hero Eyebrow</label>
                  <input
                    type="text"
                    value={cmsDraft.heroEyebrow}
                    onChange={(e) => setCmsDraft({...cmsDraft, heroEyebrow: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Hero CTA Button Label</label>
                  <input
                    type="text"
                    value={cmsDraft.heroCtaLabel}
                    onChange={(e) => setCmsDraft({...cmsDraft, heroCtaLabel: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#59544C]">Hero Headline</label>
                  <input
                    type="text"
                    value={cmsDraft.heroHeadline}
                    onChange={(e) => setCmsDraft({...cmsDraft, heroHeadline: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#59544C]">Hero Subtitle</label>
                  <textarea
                    rows={2}
                    value={cmsDraft.heroSubtitle}
                    onChange={(e) => setCmsDraft({...cmsDraft, heroSubtitle: e.target.value})}
                    className="mt-1 w-full border border-[#CFC8BA] p-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#59544C]">Hero Campaign Photograph</label>
                  <select
                    value={cmsDraft.heroImageUrl}
                    onChange={(e) => setCmsDraft({...cmsDraft, heroImageUrl: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] bg-white px-3 text-sm"
                  >
                    <option value={ASSET_HERO}>Mercer Gallery Plinth (Primary 16:9)</option>
                    <option value={ASSET_LAMP}>Alabaster Cantilever Lighting</option>
                    <option value={ASSET_ACOUSTIC}>Audium Monolith Acoustic</option>
                    <option value={ASSET_LEATHER}>Saddle Leather Weekender</option>
                    <option value={ASSET_CERAMIC}>Basalt Stoneware Set</option>
                    <option value={ASSET_THROW}>Herringbone Merino Throw</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Editorial Banner Eyebrow</label>
                  <input
                    type="text"
                    value={cmsDraft.promoEyebrow}
                    onChange={(e) => setCmsDraft({...cmsDraft, promoEyebrow: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Editorial Banner Headline</label>
                  <input
                    type="text"
                    value={cmsDraft.promoHeadline}
                    onChange={(e) => setCmsDraft({...cmsDraft, promoHeadline: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#59544C]">Editorial Banner Body</label>
                  <textarea
                    rows={2}
                    value={cmsDraft.promoBody}
                    onChange={(e) => setCmsDraft({...cmsDraft, promoBody: e.target.value})}
                    className="mt-1 w-full border border-[#CFC8BA] p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Free Shipping Threshold (Cents)</label>
                  <input
                    type="number"
                    min={0}
                    value={cmsDraft.freeShippingThresholdCents}
                    onChange={(e) =>
                      setCmsDraft({...cmsDraft, freeShippingThresholdCents: Number(e.target.value)})
                    }
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Standard Shipping (Cents)</label>
                  <input
                    type="number"
                    min={0}
                    value={cmsDraft.standardShippingCents}
                    onChange={(e) =>
                      setCmsDraft({...cmsDraft, standardShippingCents: Number(e.target.value)})
                    }
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Express Shipping (Cents)</label>
                  <input
                    type="number"
                    min={0}
                    value={cmsDraft.expressShippingCents}
                    onChange={(e) =>
                      setCmsDraft({...cmsDraft, expressShippingCents: Number(e.target.value)})
                    }
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Support Email</label>
                  <input
                    type="email"
                    value={cmsDraft.supportEmail}
                    onChange={(e) => setCmsDraft({...cmsDraft, supportEmail: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Support Phone</label>
                  <input
                    type="text"
                    value={cmsDraft.supportPhone}
                    onChange={(e) => setCmsDraft({...cmsDraft, supportPhone: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#59544C]">Studio Address</label>
                  <input
                    type="text"
                    value={cmsDraft.studioAddress}
                    onChange={(e) => setCmsDraft({...cmsDraft, studioAddress: e.target.value})}
                    className="mt-1 h-10 w-full border border-[#CFC8BA] px-3 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
              >
                <Check className="h-4 w-4" />
                <span>Publish Storefront Settings</span>
              </button>
            </form>
          )}

          {/* 6. REVIEWS MODERATION */}
          {tab === 'reviews' && (
            <div className="space-y-4">
              {adminReviews.length === 0 ? (
                <div className="border border-[#E2DDD3] bg-white p-12 text-center text-sm text-[#59544C]">
                  No customer reviews submitted yet.
                </div>
              ) : (
                adminReviews.map((rev) => (
                  <div key={rev.id} className="flex flex-col justify-between gap-4 border border-[#E2DDD3] bg-white p-5 sm:flex-row sm:items-center">
                    <div>
                      <p className="text-xs font-semibold text-[#161513]">
                        {rev.productTitle} · {rev.rating}/5 ★ — {rev.title}
                      </p>
                      <p className="mt-1 text-xs text-[#59544C]">{rev.comment}</p>
                      <p className="mt-1 font-mono text-[11px] text-[#8B8478]">
                        {rev.authorName} · {formatTimestamp(rev.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => void moderateReview(rev.id, !rev.published, rev.verifiedPurchase)}
                        className={`border px-3 py-1.5 ${
                          rev.published ? 'border-[#16A34A] text-[#16A34A]' : 'border-[#D97706] text-[#D97706]'
                        }`}
                      >
                        {rev.published ? 'Published' : 'Hidden'}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteReview(rev.id)}
                        className="text-[#8B8478] hover:text-[#DC2626]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 7. SUPPORT TICKETS & NEWSLETTER */}
          {tab === 'inbox' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <h2 className="flex items-center gap-2 font-serif text-2xl font-medium text-[#161513]">
                  <MessageSquare className="h-5 w-5 text-[#8B5E34]" />
                  <span>Support Enquiries</span>
                </h2>
                {adminTickets.length === 0 ? (
                  <p className="border border-[#E2DDD3] bg-white p-8 text-xs text-[#59544C]">
                    No client support messages yet.
                  </p>
                ) : (
                  adminTickets.map((t) => (
                    <div key={t.id} className="border border-[#E2DDD3] bg-white p-5 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#161513]">{t.subject}</p>
                          <p className="text-xs text-[#59544C]">
                            {t.name} ({t.email}) {t.orderNumber ? `· Order ${t.orderNumber}` : ''}
                          </p>
                        </div>
                        <select
                          value={t.status}
                          onChange={(e) =>
                            void updateSupportTicket(
                              t.id,
                              e.target.value as typeof t.status,
                              ticketNotes[t.id] ?? t.adminNotes,
                            )
                          }
                          className="h-8 border border-[#CFC8BA] bg-white px-2 text-xs"
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                      <p className="text-xs leading-relaxed text-[#59544C]">{t.message}</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={ticketNotes[t.id] ?? t.adminNotes}
                          onChange={(e) =>
                            setTicketNotes((prev) => ({...prev, [t.id]: e.target.value}))
                          }
                          placeholder="Internal resolution notes..."
                          className="h-8 flex-1 border border-[#CFC8BA] px-2.5 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            void updateSupportTicket(
                              t.id,
                              t.status,
                              ticketNotes[t.id] ?? t.adminNotes,
                            )
                          }
                          className="h-8 bg-[#161513] px-3 text-[11px] uppercase tracking-[0.1em] text-white"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-5">
                <h2 className="font-serif text-2xl font-medium text-[#161513]">
                  Newsletter List ({adminSubscribers.length})
                </h2>
                <div className="mt-4 divide-y divide-[#EFECE4] border border-[#E2DDD3] bg-white p-5">
                  {adminSubscribers.length === 0 ? (
                    <p className="text-xs text-[#59544C]">No newsletter subscribers yet.</p>
                  ) : (
                    adminSubscribers.map((sub) => (
                      <div key={sub.id} className="flex items-center justify-between py-2.5 text-xs">
                        <div>
                          <p className="font-mono text-[#161513]">{sub.email}</p>
                          <p className="text-[11px] text-[#8B8478]">
                            Joined {formatTimestamp(sub.createdAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void deleteSubscriber(sub.id)}
                          className="text-[#8B8478] hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
