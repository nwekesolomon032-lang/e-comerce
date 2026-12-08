# Security Specification — Maren Atelier E-Commerce Platform

## 1. Access Control Model
- **Default Deny**: Top-level wildcard `/{document=**}` rejects all unspecified read/write operations.
- **Bootstrapped Store Owners**: Verified Firebase Google Auth tokens with email matching `solmonix.tech@gmail.com` or `nwekesolomon032@gmail.com`.
- **Delegated Admins**: Registered in `/admins/{uid}` (read-only for non-bootstrapped admins, writable only by bootstrapped owners).
- **Zero-Role-Escalation Customer Profiles**: `/storeCustomers/{uid}` contains strictly profile, wishlist, and recently viewed fields—never role or privilege fields.

## 2. Collection Access Matrix
| Collection | `get` | `list` | `create` | `update` | `delete` |
|---|---|---|---|---|---|
| `/storeSettings/{id}` | Public (`id == 'main'`) | Denied | Admin | Admin | Denied |
| `/storeProducts/{id}` | Published or Admin | Published or Bootstrapped Admin | Admin | Admin | Admin |
| `/storeCoupons/{id}` | Active coupon by exact ID or Admin | Bootstrapped Admin only | Admin | Admin | Admin |
| `/storeOrders/{id}` | Owner (`customerId == uid`) or Admin | Owner (`customerId == uid`) or Bootstrapped Admin | Signed-in owner (`pending_payment`, `processing`) | Admin OR Owner updating verified Stripe `paymentStatus` / `paymentSessionId` only | Admin |
| `/storeCustomers/{uid}` | Owner (`uid`) or Admin | Denied | Owner (`uid`) | Owner (`uid`) | Owner (`uid`) or Admin |
| `/storeCustomers/{uid}/addresses/{addrId}` | Owner (`uid`) or Admin | Owner (`uid`) or Bootstrapped Admin | Owner (`uid`) | Owner (`uid`) | Owner (`uid`) |
| `/storeReviews/{id}` | Published or Admin | Published or Bootstrapped Admin | Signed-in (`userId == uid`, `rating` 1..5) | Admin (moderation) | Owner (`userId == uid`) or Admin |
| `/storeSubscribers/{id}` | Admin | Bootstrapped Admin | Public (`consented == true`) | Denied | Admin |
| `/storeSupportTickets/{id}` | Admin | Bootstrapped Admin | Public (`status == 'new'`, `adminNotes == ''`) | Admin | Admin |
| `/admins/{uid}` | Self or Admin | Bootstrapped Admin | Bootstrapped Admin | Bootstrapped Admin | Bootstrapped Admin |

## 3. Payment & Secret Integrity
- `STRIPE_SECRET_KEY` resides exclusively in server-side `process.env` and is never exposed to client bundles.
- Order `paymentStatus` transitions to `'paid'` ONLY after server-side verification via `/api/payments/verify-session` confirms `payment_status === 'paid'` from Stripe API.
