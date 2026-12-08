import React from 'react';
import {CartDrawer} from './components/CartDrawer';
import {ErrorBoundary} from './components/ErrorBoundary';
import {Footer} from './components/Footer';
import {Navbar} from './components/Navbar';
import {StoreProvider, useStore} from './context/StoreContext';
import {AboutPage, ContactPage, PolicyPage} from './pages/AboutAndInfoPages';
import {AdminDashboardPage} from './pages/AdminDashboardPage';
import {CartPage} from './pages/CartPage';
import {CheckoutPage} from './pages/CheckoutPage';
import {CustomerAccountPage} from './pages/CustomerAccountPage';
import {HomePage} from './pages/HomePage';
import {ProductDetailPage} from './pages/ProductDetailPage';
import {ShopPage} from './pages/ShopPage';

function StorefrontShell() {
  const {currentPath, toastMessage} = useStore();
  const pathname = currentPath.split('?')[0].replace(/\/+$/, '') || '/';

  const renderPage = () => {
    if (pathname === '/') return <HomePage />;
    if (pathname === '/shop') return <ShopPage mode="all" />;
    if (pathname === '/collections') return <ShopPage mode="collections" />;
    if (pathname === '/new-arrivals') return <ShopPage mode="new-arrivals" />;
    if (pathname === '/best-sellers') return <ShopPage mode="best-sellers" />;
    if (pathname.startsWith('/product/')) {
      const slug = pathname.slice('/product/'.length);
      return <ProductDetailPage slug={slug} />;
    }
    if (pathname === '/cart') return <CartPage />;
    if (pathname === '/checkout') return <CheckoutPage />;
    if (pathname === '/about') return <AboutPage />;
    if (pathname === '/contact') return <ContactPage />;
    if (pathname === '/account') return <CustomerAccountPage />;
    if (pathname === '/admin') return <AdminDashboardPage />;
    if (pathname === '/shipping-returns') return <PolicyPage type="shipping" />;
    if (pathname === '/privacy') return <PolicyPage type="privacy" />;
    if (pathname === '/terms') return <PolicyPage type="terms" />;
    return <HomePage />;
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
