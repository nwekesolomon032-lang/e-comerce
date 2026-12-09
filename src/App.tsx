import React from 'react';
import {CartDrawer} from './components/CartDrawer';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Footer} from './components/Footer';
import {Navbar} from './components/Navbar';
import {StoreProvider, useStore} from './context/StoreContext';
import {AboutPage, ContactPage, PolicyPage} from './pages/AboutAndInfoPages';
import {AdminDashboardPage} from './pages/AdminDashboardPage';
import {LoginPage, RegisterPage} from './pages/AuthPages';
import {BestSellersPage} from './pages/BestSellersPage';
import {CartPage} from './pages/CartPage';
import {CheckoutPage} from './pages/CheckoutPage';
import {CollectionDetailPage} from './pages/CollectionDetailPage';
import {CollectionsPage} from './pages/CollectionsPage';
import {CustomerAccountPage} from './pages/CustomerAccountPage';
import {FaqPage} from './pages/FaqPage';
import {HomePage} from './pages/HomePage';
import {NewArrivalsPage} from './pages/NewArrivalsPage';
import {NotFoundPage} from './pages/NotFoundPage';
import {OrderConfirmationPage} from './pages/OrderConfirmationPage';
import {ProductDetailPage} from './pages/ProductDetailPage';
import {SearchPage} from './pages/SearchPage';
import {ShopPage} from './pages/ShopPage';
import {TrackOrderPage} from './pages/TrackOrderPage';
import {WishlistPage} from './pages/WishlistPage';

function StorefrontShell() {
  const {currentPath, toastMessage} = useStore();
  const pathname = currentPath.split('?')[0].replace(/\/+$/, '') || '/';

  const renderPage = () => {
    if (pathname === '/') return <HomePage />;
    if (pathname === '/shop') return <ShopPage mode="all" />;
    if (pathname === '/new-arrivals') return <NewArrivalsPage />;
    if (pathname === '/best-sellers') return <BestSellersPage />;
    if (pathname === '/collections') return <CollectionsPage />;
    if (pathname.startsWith('/collections/')) {
      const slug = decodeURIComponent(pathname.slice('/collections/'.length));
      if (!slug || slug.includes('/')) return <NotFoundPage />;
      return <CollectionDetailPage slug={slug} />;
    }
    if (pathname.startsWith('/products/')) {
      const slug = decodeURIComponent(pathname.slice('/products/'.length));
      if (!slug || slug.includes('/')) return <NotFoundPage />;
      return <ProductDetailPage slug={slug} />;
    }
    if (pathname.startsWith('/product/')) {
      const slug = decodeURIComponent(pathname.slice('/product/'.length));
      if (!slug || slug.includes('/')) return <NotFoundPage />;
      return <ProductDetailPage slug={slug} />;
    }
    if (pathname === '/search') return <SearchPage />;
    if (pathname === '/wishlist') return <WishlistPage />;
    if (pathname === '/cart') return <CartPage />;
    if (pathname === '/checkout') return <CheckoutPage />;
    if (pathname === '/order-confirmation') return <OrderConfirmationPage />;
    if (pathname === '/about') return <AboutPage />;
    if (pathname === '/contact') return <ContactPage />;
    if (pathname === '/faq') return <FaqPage />;
    if (pathname === '/login') return <LoginPage />;
    if (pathname === '/register') return <RegisterPage />;
    if (pathname === '/account') return <CustomerAccountPage />;
    if (pathname === '/track-order') return <TrackOrderPage />;
    if (pathname === '/privacy-policy' || pathname === '/privacy') {
      return <PolicyPage type="privacy" />;
    }
    if (pathname === '/terms') return <PolicyPage type="terms" />;
    if (pathname === '/shipping-policy' || pathname === '/shipping-returns') {
      return <PolicyPage type="shipping" />;
    }
    if (pathname === '/returns-policy') return <PolicyPage type="returns" />;
    if (pathname === '/admin') return <AdminDashboardPage />;
    return <NotFoundPage />;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F6F2] text-[#161513]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />
      <CartDrawer />

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 border border-[#CFC8BA] bg-[#161513] px-5 py-3 text-xs font-medium tracking-[0.08em] text-[#F8F6F2] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StorefrontShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
