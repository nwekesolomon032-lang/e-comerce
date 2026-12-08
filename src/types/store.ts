export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
  size: string;
  stock: number;
}

export interface StoreProduct {
  id: string;
  slug: string;
  sku: string;
  title: string;
  category: string;
  collection: string;
  priceCents: number;
  compareAtCents: number;
  shortDesc: string;
  description: string;
  materials: string;
  dimensions: string;
  images: string[];
  variants: ProductVariant[];
  totalStock: number;
  badge: string;
  newArrival: boolean;
  bestSeller: boolean;
  published: boolean;
  salesCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface StoreSettings {
  brandName: string;
  announcementText: string;
  announcementVisible: boolean;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroCtaLabel: string;
  promoEyebrow: string;
  promoHeadline: string;
  promoBody: string;
  freeShippingThresholdCents: number;
  standardShippingCents: number;
  expressShippingCents: number;
  supportEmail: string;
  supportPhone: string;
  studioAddress: string;
  updatedBy?: string;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  sku: string;
  image: string;
  variantId: string;
  variantLabel: string;
  priceCents: number;
  quantity: number;
}

export interface StoreCoupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minSubtotalCents: number;
  active: boolean;
  description: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  postalCode: string;
  country: string;
}

export interface SavedCustomerAddress extends ShippingAddress {
  id: string;
  label: string;
  isDefault: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CustomerProfile {
  displayName: string;
  email: string;
  phone: string;
  wishlistIds: string[];
  recentlyViewedIds: string[];
  updatedAt?: unknown;
}

export interface StoreOrder {
  id: string;
  customerId: string;
  customerEmail: string;
  customerName: string;
  orderNumber: string;
  items: CartItem[];
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  couponCode: string;
  deliveryMethod: 'standard' | 'express';
  shippingAddress: ShippingAddress;
  paymentStatus: 'pending_payment' | 'paid' | 'failed';
  paymentProvider: string;
  paymentSessionId: string;
  fulfillmentStatus: 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductReview {
  id: string;
  productId: string;
  productTitle: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  published: boolean;
  createdAt?: unknown;
}

export interface StoreSubscriber {
  id: string;
  email: string;
  consented: boolean;
  createdAt?: unknown;
}

export interface SupportTicket {
  id: string;
  name: string;
  email: string;
  orderNumber: string;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  label: string;
  createdAt?: unknown;
}
