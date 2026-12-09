import React, {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isBootstrappedAdminEmail,
  OperationType,
} from '../lib/firebase';
import {
  DEFAULT_COUPONS,
  DEFAULT_STORE_SETTINGS,
  INITIAL_STORE_PRODUCTS,
} from '../data/catalogData';
import type {
  CartItem,
  CustomerProfile,
  ProductReview,
  SavedCustomerAddress,
  StoreCoupon,
  StoreOrder,
  StoreProduct,
  StoreSettings,
  StoreSubscriber,
  SupportTicket,
} from '../types/store';

const CART_STORAGE_KEY = 'maren_atelier_cart_v1';
const WISHLIST_STORAGE_KEY = 'maren_atelier_wishlist_v1';
const RECENT_STORAGE_KEY = 'maren_atelier_recent_v1';
const COUPON_STORAGE_KEY = 'maren_atelier_coupon_v1';
const AUTH_REDIRECT_STORAGE_KEY = 'veyora_auth_redirect_v1';

export interface PendingRegistrationProfile {
  displayName: string;
  phone: string;
  joinDispatches: boolean;
}

export interface GoogleAuthOptions {
  redirectTo?: string;
  pendingProfile?: PendingRegistrationProfile;
}

interface StoredAuthRedirectPayload {
  redirectTo?: string;
  pendingProfile?: PendingRegistrationProfile;
  createdAt: number;
}

function sanitizeInternalPath(raw?: string): string | undefined {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return undefined;
  return raw;
}

function readPendingRedirectPayload(): StoredAuthRedirectPayload | null {
  try {
    const raw = sessionStorage.getItem(AUTH_REDIRECT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAuthRedirectPayload;
    if (!parsed || typeof parsed.createdAt !== 'number') return null;
    if (Date.now() - parsed.createdAt > 1000 * 60 * 30) {
      sessionStorage.removeItem(AUTH_REDIRECT_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function savePendingRedirectPayload(options?: GoogleAuthOptions) {
  try {
    const payload: StoredAuthRedirectPayload = {
      redirectTo: sanitizeInternalPath(options?.redirectTo),
      pendingProfile: options?.pendingProfile,
      createdAt: Date.now(),
    };
    sessionStorage.setItem(AUTH_REDIRECT_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage unavailability
  }
}

function clearPendingRedirectPayload() {
  try {
    sessionStorage.removeItem(AUTH_REDIRECT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

interface StoreContextValue {
  currentPath: string;
  navigate: (to: string) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  popupBlockedNotice: boolean;
  clearPopupBlockedNotice: () => void;
  signInWithGoogle: (options?: GoogleAuthOptions) => Promise<User | null>;
  signInWithGoogleRedirect: (options?: GoogleAuthOptions) => Promise<void>;
  signOutUser: () => Promise<void>;

  settings: StoreSettings;
  products: StoreProduct[];
  allProductsAdmin: StoreProduct[];
  productsLoading: boolean;
  publishedReviews: ProductReview[];

  cartItems: CartItem[];
  cartCount: number;
  cartSubtotalCents: number;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  addToCart: (product: StoreProduct, variantId?: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;

  appliedCoupon: StoreCoupon | null;
  discountCents: number;
  applyCouponCode: (code: string) => Promise<{ok: boolean; message: string}>;
  removeCoupon: () => void;

  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  recentlyViewedIds: string[];
  trackRecentlyViewed: (productId: string) => void;

  customerProfile: CustomerProfile | null;
  updateCustomerProfile: (data: {displayName: string; phone: string}) => Promise<void>;
  customerAddresses: SavedCustomerAddress[];
  saveCustomerAddress: (addr: Omit<SavedCustomerAddress, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  deleteCustomerAddress: (addressId: string) => Promise<void>;
  customerOrders: StoreOrder[];

  submitProductReview: (input: {
    productId: string;
    productTitle: string;
    rating: number;
    title: string;
    comment: string;
  }) => Promise<void>;
  subscribeNewsletter: (email: string) => Promise<void>;
  submitSupportTicket: (input: {
    name: string;
    email: string;
    orderNumber: string;
    subject: string;
    message: string;
  }) => Promise<void>;

  // Admin state & mutations
  adminOrders: StoreOrder[];
  adminCoupons: StoreCoupon[];
  adminReviews: ProductReview[];
  adminSubscribers: StoreSubscriber[];
  adminTickets: SupportTicket[];
  seedInitialCatalogIfEmpty: () => Promise<void>;
  saveStoreProduct: (product: Omit<StoreProduct, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteStoreProduct: (productId: string) => Promise<void>;
  saveStoreSettings: (nextSettings: StoreSettings) => Promise<void>;
  updateOrderStatus: (
    orderId: string,
    updates: {
      fulfillmentStatus?: StoreOrder['fulfillmentStatus'];
      paymentStatus?: StoreOrder['paymentStatus'];
      trackingNumber?: string;
    },
  ) => Promise<void>;
  saveCoupon: (coupon: Omit<StoreCoupon, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  deleteCoupon: (couponId: string) => Promise<void>;
  moderateReview: (reviewId: string, published: boolean, verifiedPurchase: boolean) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  updateSupportTicket: (ticketId: string, status: SupportTicket['status'], adminNotes: string) => Promise<void>;
  deleteSubscriber: (subscriberId: string) => Promise<void>;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({children}: {children: React.ReactNode}) {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/',
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [delegatedAdmin, setDelegatedAdmin] = useState(false);
  const [popupBlockedNotice, setPopupBlockedNotice] = useState(false);

  const clearPopupBlockedNotice = useCallback(() => {
    setPopupBlockedNotice(false);
  }, []);

  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [firestoreProducts, setFirestoreProducts] = useState<StoreProduct[] | null>(null);
  const [adminProducts, setAdminProducts] = useState<StoreProduct[] | null>(null);
  const [productsLoading, setProductsLoading] = useState(true);
  const [publishedReviews, setPublishedReviews] = useState<ProductReview[]>([]);

  const [cartItems, setCartItems] = useState<CartItem[]>(() => readStorage(CART_STORAGE_KEY, []));
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<StoreCoupon | null>(() =>
    readStorage(COUPON_STORAGE_KEY, null),
  );

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => readStorage(WISHLIST_STORAGE_KEY, []));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage(RECENT_STORAGE_KEY, []),
  );

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [customerAddresses, setCustomerAddresses] = useState<SavedCustomerAddress[]>([]);
  const [customerOrders, setCustomerOrders] = useState<StoreOrder[]>([]);

  const [adminOrders, setAdminOrders] = useState<StoreOrder[]>([]);
  const [adminCoupons, setAdminCoupons] = useState<StoreCoupon[]>([]);
  const [adminReviews, setAdminReviews] = useState<ProductReview[]>([]);
  const [adminSubscribers, setAdminSubscribers] = useState<StoreSubscriber[]>([]);
  const [adminTickets, setAdminTickets] = useState<SupportTicket[]>([]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const navigate = useCallback((to: string) => {
    if (typeof window === 'undefined') return;
    const target = to.startsWith('/') ? to : `/${to}`;
    window.history.pushState({}, '', target);
    setCurrentPath(target);
    setPopupBlockedNotice(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Persist cart & guest lists locally
  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  useEffect(() => {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(recentlyViewedIds));
  }, [recentlyViewedIds]);

  useEffect(() => {
    localStorage.setItem(COUPON_STORAGE_KEY, JSON.stringify(appliedCoupon));
  }, [appliedCoupon]);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    return isBootstrappedAdminEmail(user.email) || delegatedAdmin;
  }, [user, delegatedAdmin]);

  // Auth & redirect result listener
  useEffect(() => {
    let active = true;

    const finalizePendingRedirect = async (authedUser: User) => {
      const pending = readPendingRedirectPayload();
      if (!pending) return;
      clearPendingRedirectPayload();

      if (pending.pendingProfile) {
        try {
          await setDoc(doc(db, 'storeCustomers', authedUser.uid), {
            displayName: (pending.pendingProfile.displayName || authedUser.displayName || '').slice(0, 120),
            email: (authedUser.email || '').slice(0, 160),
            phone: (pending.pendingProfile.phone || '').slice(0, 40),
            wishlistIds: readStorage<string[]>(WISHLIST_STORAGE_KEY, []).slice(0, 100),
            recentlyViewedIds: readStorage<string[]>(RECENT_STORAGE_KEY, []).slice(0, 20),
            updatedAt: serverTimestamp(),
          });
          if (pending.pendingProfile.joinDispatches && authedUser.email) {
            const subId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            await setDoc(doc(db, 'storeSubscribers', subId), {
              email: authedUser.email.trim().toLowerCase().slice(0, 160),
              consented: true,
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          console.error('Failed saving onboarding profile after redirect:', err);
        }
      }

      if (pending.redirectTo && typeof window !== 'undefined') {
        const current = window.location.pathname + window.location.search;
        if (current !== pending.redirectTo) {
          window.history.replaceState({}, '', pending.redirectTo);
          setCurrentPath(pending.redirectTo);
        }
      }
      if (active) {
        showToast('Signed in with Google');
      }
    };

    getRedirectResult(auth)
      .then((res) => {
        if (res?.user) {
          void finalizePendingRedirect(res.user);
        }
      })
      .catch((err) => {
        clearPendingRedirectPayload();
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as {code: unknown}).code)
            : '';
        if (code === 'auth/unauthorized-domain') {
          const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
          showToast(
            `Domain "${host}" is not authorized in Firebase Authentication → Settings → Authorized domains.`,
          );
        } else if (code && code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
          console.error('Redirect sign-in error:', code, err);
        }
      });

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      if (nextUser) {
        setPopupBlockedNotice(false);
        if (isBootstrappedAdminEmail(nextUser.email)) {
          setDelegatedAdmin(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
            if (active) setDelegatedAdmin(adminSnap.exists());
          } catch {
            if (active) setDelegatedAdmin(false);
          }
        }
        void finalizePendingRedirect(nextUser);
      } else {
        setDelegatedAdmin(false);
      }
      if (active) setAuthReady(true);
    });
    return () => {
      active = false;
      unsub();
    };
  }, [showToast]);

  // Global Store Settings listener
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'storeSettings', 'main'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as Partial<StoreSettings>;
          const legacyBrands = new Set(['MAREN ATELIER', 'RAYBAND STUDIO', 'Rayband Studio']);
          const normalizedBrand =
            data.brandName && legacyBrands.has(data.brandName.trim()) ? 'VEYORA' : data.brandName;
          const normalizedEyebrow =
            typeof data.heroEyebrow === 'string'
              ? data.heroEyebrow.replace(/RAYBAND STUDIO|MAREN ATELIER/gi, 'VEYORA')
              : undefined;
          const normalizedEmail =
            data.supportEmail === 'concierge@raybandstudio.com'
              ? 'concierge@veyora.com'
              : data.supportEmail;
          setSettings({
            ...DEFAULT_STORE_SETTINGS,
            ...data,
            ...(normalizedBrand ? {brandName: normalizedBrand} : {}),
            ...(normalizedEyebrow !== undefined ? {heroEyebrow: normalizedEyebrow} : {}),
            ...(normalizedEmail ? {supportEmail: normalizedEmail} : {}),
          });
        } else {
          setSettings(DEFAULT_STORE_SETTINGS);
        }
      },
      (err) => {
        console.error('storeSettings listener error:', err.message);
      },
    );
    return () => unsub();
  }, []);

  // Public published products listener
  useEffect(() => {
    const q = query(collection(db, 'storeProducts'), where('published', '==', true));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<StoreProduct, 'id'>)}));
        setFirestoreProducts(rows);
        setProductsLoading(false);
      },
      (err) => {
        console.error('storeProducts listener error:', err.message);
        setProductsLoading(false);
      },
    );
    return () => unsub();
  }, []);

  // Published reviews listener
  useEffect(() => {
    const q = query(collection(db, 'storeReviews'), where('published', '==', true));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ProductReview, 'id'>)}));
        setPublishedReviews(rows);
      },
      (err) => {
        console.error('storeReviews listener error:', err.message);
      },
    );
    return () => unsub();
  }, []);

  // Signed-in customer data listeners
  useEffect(() => {
    if (!user) {
      setCustomerProfile(null);
      setCustomerAddresses([]);
      setCustomerOrders([]);
      return;
    }

    const profileRef = doc(db, 'storeCustomers', user.uid);
    const unsubProfile = onSnapshot(
      profileRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as CustomerProfile;
          setCustomerProfile(data);
          if (Array.isArray(data.wishlistIds)) {
            setWishlistIds((prev) => Array.from(new Set([...data.wishlistIds, ...prev])).slice(0, 100));
          }
          if (Array.isArray(data.recentlyViewedIds) && data.recentlyViewedIds.length > 0) {
            setRecentlyViewedIds(data.recentlyViewedIds.slice(0, 12));
          }
        } else {
          setCustomerProfile({
            displayName: user.displayName || '',
            email: user.email || '',
            phone: '',
            wishlistIds,
            recentlyViewedIds,
          });
        }
      },
      (err) => console.error('customer profile error:', err.message),
    );

    const addrRef = collection(db, 'storeCustomers', user.uid, 'addresses');
    const unsubAddr = onSnapshot(
      addrRef,
      (snap) => {
        setCustomerAddresses(
          snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<SavedCustomerAddress, 'id'>)})),
        );
      },
      (err) => console.error('addresses listener error:', err.message),
    );

    const ordQ = query(
      collection(db, 'storeOrders'),
      where('customerId', '==', user.uid),
      limit(100),
    );
    const toMs = (ts: unknown): number => {
      if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as {toMillis: () => number}).toMillis === 'function') {
        return (ts as {toMillis: () => number}).toMillis();
      }
      return 0;
    };
    const unsubOrd = onSnapshot(
      ordQ,
      (snap) => {
        const rows = snap.docs
          .map((d) => ({id: d.id, ...(d.data() as Omit<StoreOrder, 'id'>)}))
          .sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt));
        setCustomerOrders(rows);
      },
      (err) => console.error('customerOrders listener error:', err.message),
    );

    return () => {
      unsubProfile();
      unsubAddr();
      unsubOrd();
    };
  }, [user]);

  // Admin-only listeners
  useEffect(() => {
    if (!isAdmin) {
      setAdminProducts(null);
      setAdminOrders([]);
      setAdminCoupons([]);
      setAdminReviews([]);
      setAdminSubscribers([]);
      setAdminTickets([]);
      return;
    }

    const unsubProd = onSnapshot(
      collection(db, 'storeProducts'),
      (snap) => {
        setAdminProducts(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<StoreProduct, 'id'>)})));
      },
      (err) => console.error('admin storeProducts error:', err.message),
    );

    const unsubOrd = onSnapshot(
      query(collection(db, 'storeOrders'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAdminOrders(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<StoreOrder, 'id'>)})));
      },
      (err) => console.error('admin orders error:', err.message),
    );

    const unsubCoup = onSnapshot(
      collection(db, 'storeCoupons'),
      (snap) => {
        setAdminCoupons(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<StoreCoupon, 'id'>)})));
      },
      (err) => console.error('admin coupons error:', err.message),
    );

    const unsubRev = onSnapshot(
      query(collection(db, 'storeReviews'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAdminReviews(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<ProductReview, 'id'>)})));
      },
      (err) => console.error('admin reviews error:', err.message),
    );

    const unsubSub = onSnapshot(
      query(collection(db, 'storeSubscribers'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAdminSubscribers(
          snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<StoreSubscriber, 'id'>)})),
        );
      },
      (err) => console.error('admin subscribers error:', err.message),
    );

    const unsubTick = onSnapshot(
      query(collection(db, 'storeSupportTickets'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAdminTickets(snap.docs.map((d) => ({id: d.id, ...(d.data() as Omit<SupportTicket, 'id'>)})));
      },
      (err) => console.error('admin tickets error:', err.message),
    );

    return () => {
      unsubProd();
      unsubOrd();
      unsubCoup();
      unsubRev();
      unsubSub();
      unsubTick();
    };
  }, [isAdmin]);

  // Seed initial Firestore catalog cleanly when admin visits and DB has 0 products
  const seedInitialCatalogIfEmpty = useCallback(async () => {
    if (!isAdmin || !user) return;
    try {
      const existingProductsSnap = await getDocs(query(collection(db, 'storeProducts'), limit(1)));
      if (existingProductsSnap.empty) {
        for (const item of INITIAL_STORE_PRODUCTS) {
          await setDoc(doc(db, 'storeProducts', item.id), {
            slug: item.slug,
            sku: item.sku,
            title: item.title,
            category: item.category,
            collection: item.collection,
            priceCents: item.priceCents,
            compareAtCents: item.compareAtCents,
            shortDesc: item.shortDesc,
            description: item.description,
            materials: item.materials,
            dimensions: item.dimensions,
            images: item.images,
            variants: item.variants,
            totalStock: item.totalStock,
            badge: item.badge,
            newArrival: item.newArrival,
            bestSeller: item.bestSeller,
            published: item.published,
            salesCount: item.salesCount,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      const settingsSnap = await getDoc(doc(db, 'storeSettings', 'main'));
      if (!settingsSnap.exists()) {
        await setDoc(doc(db, 'storeSettings', 'main'), {
          ...DEFAULT_STORE_SETTINGS,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
      }
      const existingCouponsSnap = await getDocs(query(collection(db, 'storeCoupons'), limit(1)));
      if (existingCouponsSnap.empty) {
        for (const coupon of DEFAULT_COUPONS) {
          await setDoc(doc(db, 'storeCoupons', coupon.code), {
            code: coupon.code,
            type: coupon.type,
            value: coupon.value,
            minSubtotalCents: coupon.minSubtotalCents,
            active: coupon.active,
            description: coupon.description,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'storeProducts/seed');
    }
  }, [isAdmin, user]);

  const products = useMemo(() => {
    if (firestoreProducts && firestoreProducts.length > 0) {
      return firestoreProducts;
    }
    return INITIAL_STORE_PRODUCTS;
  }, [firestoreProducts]);

  const allProductsAdmin = useMemo(() => {
    if (adminProducts && adminProducts.length > 0) {
      return adminProducts;
    }
    return INITIAL_STORE_PRODUCTS;
  }, [adminProducts]);

  const signInWithGoogleRedirect = useCallback(
    async (options?: GoogleAuthOptions) => {
      const fallbackPath =
        typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/';
      savePendingRedirectPayload({
        ...options,
        redirectTo: options?.redirectTo || fallbackPath,
      });
      setPopupBlockedNotice(false);
      try {
        await signInWithRedirect(auth, googleProvider);
      } catch (err) {
        clearPendingRedirectPayload();
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as {code: unknown}).code)
            : '';
        if (code === 'auth/unauthorized-domain') {
          const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
          const msg = `Domain "${host}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
          showToast(msg);
          throw new Error(msg);
        }
        const msg = err instanceof Error ? err.message : 'Unable to start Google redirect sign-in.';
        showToast(msg);
        throw new Error(msg);
      }
    },
    [showToast],
  );

  const signInWithGoogle = useCallback(
    async (options?: GoogleAuthOptions) => {
      setPopupBlockedNotice(false);
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        return cred.user;
      } catch (err) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as {code: unknown}).code)
            : '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          showToast('Google sign-in was cancelled.');
          return null;
        }
        if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
          const isEmbeddedIframe = (() => {
            try {
              return typeof window !== 'undefined' && window.self !== window.top;
            } catch {
              return true;
            }
          })();

          if (!isEmbeddedIframe) {
            showToast('Popup blocked by browser — continuing via Google redirect...');
            await signInWithGoogleRedirect(options);
            return null;
          }

          setPopupBlockedNotice(true);
          const msg =
            'Browser blocked the sign-in popup inside the embedded view. Open this page in a new tab or allow popups for this site.';
          showToast(msg);
          throw new Error(msg);
        }
        if (code === 'auth/unauthorized-domain') {
          const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
          const msg = `Domain "${host}" is not authorized in Firebase Console → Authentication → Settings → Authorized domains.`;
          showToast(msg);
          throw new Error(msg);
        }
        const fallback = err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
        showToast(fallback);
        throw new Error(fallback);
      }
    },
    [showToast, signInWithGoogleRedirect],
  );

  const signOutUser = useCallback(async () => {
    clearPendingRedirectPayload();
    setPopupBlockedNotice(false);
    await signOut(auth);
  }, []);

  const addToCart = useCallback(
    (product: StoreProduct, variantId?: string, quantity = 1, openDrawer = true) => {
      const selectedVariant =
        product.variants.find((v) => v.id === variantId) || product.variants[0];
      const safeVarId = selectedVariant?.id || 'default';
      const safeVarLabel = selectedVariant
        ? `${selectedVariant.name}${selectedVariant.size ? ` · ${selectedVariant.size}` : ''}`
        : 'Standard';
      const maxAvailable = selectedVariant?.stock ?? product.totalStock;
      if (maxAvailable <= 0) {
        showToast('This finish is currently out of stock.');
        return;
      }

      setCartItems((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.variantId === safeVarId,
        );
        if (idx >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(maxAvailable, next[idx].quantity + quantity);
          next[idx] = {...next[idx], quantity: updatedQty};
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            title: product.title,
            sku: product.sku,
            image: product.images[0] || '',
            variantId: safeVarId,
            variantLabel: safeVarLabel,
            priceCents: product.priceCents,
            quantity: Math.min(maxAvailable, Math.max(1, quantity)),
          },
        ];
      });

      if (openDrawer) {
        setCartDrawerOpen(true);
      } else {
        showToast(`${product.title} added to bag`);
      }
    },
    [showToast],
  );

  const updateCartQty = useCallback((productId: string, variantId: string, quantity: number) => {
    setCartItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => !(item.productId === productId && item.variantId === variantId));
      }
      return prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? {...item, quantity: Math.min(50, quantity)}
          : item,
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId)),
    );
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
    setAppliedCoupon(null);
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const cartSubtotalCents = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
    [cartItems],
  );

  const discountCents = useMemo(() => {
    if (!appliedCoupon || !appliedCoupon.active) return 0;
    if (cartSubtotalCents < appliedCoupon.minSubtotalCents) return 0;
    if (appliedCoupon.type === 'percent') {
      return Math.round((cartSubtotalCents * appliedCoupon.value) / 100);
    }
    return Math.min(cartSubtotalCents, appliedCoupon.value);
  }, [appliedCoupon, cartSubtotalCents]);

  const applyCouponCode = useCallback(
    async (rawCode: string): Promise<{ok: boolean; message: string}> => {
      const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      if (!code) {
        return {ok: false, message: 'Enter a promo code.'};
      }
      try {
        const snap = await getDoc(doc(db, 'storeCoupons', code));
        let coupon: StoreCoupon | null = null;
        if (snap.exists()) {
          coupon = {id: snap.id, ...(snap.data() as Omit<StoreCoupon, 'id'>)};
        } else {
          coupon = DEFAULT_COUPONS.find((c) => c.code === code) || null;
        }
        if (!coupon || !coupon.active) {
          return {ok: false, message: 'Code not found or no longer active.'};
        }
        if (cartSubtotalCents < coupon.minSubtotalCents) {
          return {
            ok: false,
            message: `Minimum order of $${(coupon.minSubtotalCents / 100).toFixed(0)} required for ${coupon.code}.`,
          };
        }
        setAppliedCoupon(coupon);
        return {ok: true, message: `${coupon.code} applied — ${coupon.description}`};
      } catch {
        return {ok: false, message: 'Unable to validate promo code right now.'};
      }
    },
    [cartSubtotalCents],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const syncCustomerDoc = useCallback(
    async (nextWishlist: string[], nextRecent: string[], overrides?: Partial<CustomerProfile>) => {
      if (!user) return;
      try {
        await setDoc(doc(db, 'storeCustomers', user.uid), {
          displayName: overrides?.displayName ?? customerProfile?.displayName ?? user.displayName ?? '',
          email: user.email || '',
          phone: overrides?.phone ?? customerProfile?.phone ?? '',
          wishlistIds: nextWishlist.slice(0, 100),
          recentlyViewedIds: nextRecent.slice(0, 20),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `storeCustomers/${user.uid}`);
      }
    },
    [user, customerProfile],
  );

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const exists = wishlistIds.includes(productId);
      const next = exists ? wishlistIds.filter((id) => id !== productId) : [productId, ...wishlistIds];
      setWishlistIds(next);
      showToast(exists ? 'Removed from saved items' : 'Saved to your wishlist');
      if (user) {
        await syncCustomerDoc(next, recentlyViewedIds);
      }
    },
    [wishlistIds, recentlyViewedIds, user, syncCustomerDoc, showToast],
  );

  const trackRecentlyViewed = useCallback(
    (productId: string) => {
      setRecentlyViewedIds((prev) => {
        if (prev[0] === productId) return prev;
        const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 10);
        if (user) {
          void syncCustomerDoc(wishlistIds, next);
        }
        return next;
      });
    },
    [user, wishlistIds, syncCustomerDoc],
  );

  const updateCustomerProfile = useCallback(
    async (data: {displayName: string; phone: string}) => {
      if (!user) throw new Error('Sign in to update your profile.');
      await syncCustomerDoc(wishlistIds, recentlyViewedIds, {
        displayName: data.displayName.trim(),
        phone: data.phone.trim(),
      });
      showToast('Account profile updated');
    },
    [user, wishlistIds, recentlyViewedIds, syncCustomerDoc, showToast],
  );

  const saveCustomerAddress = useCallback(
    async (
      addr: Omit<SavedCustomerAddress, 'id' | 'createdAt' | 'updatedAt'>,
      existingId?: string,
    ) => {
      if (!user) throw new Error('Sign in to save delivery addresses.');
      const addrId = existingId || `addr-${Date.now()}`;
      const ref = doc(db, 'storeCustomers', user.uid, 'addresses', addrId);
      try {
        if (existingId) {
          await updateDoc(ref, {
            ...addr,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            ...addr,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        showToast('Delivery address saved');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `storeCustomers/${user.uid}/addresses/${addrId}`);
      }
    },
    [user, showToast],
  );

  const deleteCustomerAddress = useCallback(
    async (addressId: string) => {
      if (!user) return;
      try {
        await deleteDoc(doc(db, 'storeCustomers', user.uid, 'addresses', addressId));
        showToast('Address removed');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeCustomers/${user.uid}/addresses/${addressId}`);
      }
    },
    [user, showToast],
  );

  const submitProductReview = useCallback(
    async (input: {
      productId: string;
      productTitle: string;
      rating: number;
      title: string;
      comment: string;
    }) => {
      if (!user) throw new Error('Sign in with Google to submit a review.');
      const revId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const hasPurchased = customerOrders.some(
        (ord) =>
          ord.paymentStatus === 'paid' &&
          ord.items.some((item) => item.productId === input.productId),
      );
      try {
        await setDoc(doc(db, 'storeReviews', revId), {
          productId: input.productId,
          productTitle: input.productTitle.slice(0, 140),
          userId: user.uid,
          authorName: (user.displayName || 'Atelier Client').slice(0, 100),
          rating: Math.max(1, Math.min(5, Math.round(input.rating))),
          title: input.title.trim().slice(0, 120),
          comment: input.comment.trim().slice(0, 1200),
          verifiedPurchase: hasPurchased,
          published: true,
          createdAt: serverTimestamp(),
        });
        showToast('Review published — thank you');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `storeReviews/${revId}`);
      }
    },
    [user, customerOrders, showToast],
  );

  const subscribeNewsletter = useCallback(
    async (email: string) => {
      const normalized = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        throw new Error('Please enter a valid email address.');
      }
      const subId = `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      try {
        await setDoc(doc(db, 'storeSubscribers', subId), {
          email: normalized,
          consented: true,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `storeSubscribers/${subId}`);
      }
    },
    [],
  );

  const submitSupportTicket = useCallback(
    async (input: {
      name: string;
      email: string;
      orderNumber: string;
      subject: string;
      message: string;
    }) => {
      const id = `tkt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      try {
        await setDoc(doc(db, 'storeSupportTickets', id), {
          name: input.name.trim(),
          email: input.email.trim(),
          orderNumber: input.orderNumber.trim(),
          subject: input.subject.trim(),
          message: input.message.trim(),
          status: 'new',
          adminNotes: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `storeSupportTickets/${id}`);
      }
    },
    [],
  );

  // Admin Mutations
  const saveStoreProduct = useCallback(
    async (product: Omit<StoreProduct, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const ref = doc(db, 'storeProducts', product.id);
      const {id: _ignore, ...payload} = product;
      try {
        if (isNew) {
          await setDoc(ref, {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(ref, {
            ...payload,
            updatedAt: serverTimestamp(),
          });
        }
        showToast(isNew ? 'Product published to catalog' : 'Product updated');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `storeProducts/${product.id}`);
      }
    },
    [showToast],
  );

  const deleteStoreProduct = useCallback(
    async (productId: string) => {
      try {
        await deleteDoc(doc(db, 'storeProducts', productId));
        showToast('Product deleted');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeProducts/${productId}`);
      }
    },
    [showToast],
  );

  const saveStoreSettings = useCallback(
    async (nextSettings: StoreSettings) => {
      if (!user) throw new Error('Authentication required');
      try {
        await setDoc(doc(db, 'storeSettings', 'main'), {
          ...nextSettings,
          updatedBy: user.uid,
          updatedAt: serverTimestamp(),
        });
        showToast('Storefront settings saved');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'storeSettings/main');
      }
    },
    [user, showToast],
  );

  const updateOrderStatus = useCallback(
    async (
      orderId: string,
      updates: {
        fulfillmentStatus?: StoreOrder['fulfillmentStatus'];
        paymentStatus?: StoreOrder['paymentStatus'];
        trackingNumber?: string;
      },
    ) => {
      try {
        await updateDoc(doc(db, 'storeOrders', orderId), {
          ...updates,
          updatedAt: serverTimestamp(),
        });
        showToast('Order updated');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `storeOrders/${orderId}`);
      }
    },
    [showToast],
  );

  const saveCoupon = useCallback(
    async (coupon: Omit<StoreCoupon, 'id' | 'createdAt' | 'updatedAt'>) => {
      const code = coupon.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      try {
        await setDoc(doc(db, 'storeCoupons', code), {
          ...coupon,
          code,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast(`Coupon ${code} saved`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `storeCoupons/${code}`);
      }
    },
    [showToast],
  );

  const deleteCoupon = useCallback(
    async (couponId: string) => {
      try {
        await deleteDoc(doc(db, 'storeCoupons', couponId));
        showToast('Coupon removed');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeCoupons/${couponId}`);
      }
    },
    [showToast],
  );

  const moderateReview = useCallback(
    async (reviewId: string, published: boolean, verifiedPurchase: boolean) => {
      try {
        await updateDoc(doc(db, 'storeReviews', reviewId), {
          published,
          verifiedPurchase,
        });
        showToast('Review moderation updated');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `storeReviews/${reviewId}`);
      }
    },
    [showToast],
  );

  const deleteReview = useCallback(
    async (reviewId: string) => {
      try {
        await deleteDoc(doc(db, 'storeReviews', reviewId));
        showToast('Review deleted');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeReviews/${reviewId}`);
      }
    },
    [showToast],
  );

  const updateSupportTicket = useCallback(
    async (ticketId: string, status: SupportTicket['status'], adminNotes: string) => {
      try {
        await updateDoc(doc(db, 'storeSupportTickets', ticketId), {
          status,
          adminNotes,
          updatedAt: serverTimestamp(),
        });
        showToast('Support ticket updated');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `storeSupportTickets/${ticketId}`);
      }
    },
    [showToast],
  );

  const deleteSubscriber = useCallback(
    async (subscriberId: string) => {
      try {
        await deleteDoc(doc(db, 'storeSubscribers', subscriberId));
        showToast('Subscriber removed');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `storeSubscribers/${subscriberId}`);
      }
    },
    [showToast],
  );

  const value: StoreContextValue = {
    currentPath,
    navigate,
    user,
    authReady,
    isAdmin,
    popupBlockedNotice,
    clearPopupBlockedNotice,
    signInWithGoogle,
    signInWithGoogleRedirect,
    signOutUser,
    settings,
    products,
    allProductsAdmin,
    productsLoading,
    publishedReviews,
    cartItems,
    cartCount,
    cartSubtotalCents,
    cartDrawerOpen,
    setCartDrawerOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    appliedCoupon,
    discountCents,
    applyCouponCode,
    removeCoupon,
    wishlistIds,
    toggleWishlist,
    recentlyViewedIds,
    trackRecentlyViewed,
    customerProfile,
    updateCustomerProfile,
    customerAddresses,
    saveCustomerAddress,
    deleteCustomerAddress,
    customerOrders,
    submitProductReview,
    subscribeNewsletter,
    submitSupportTicket,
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
    toastMessage,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
