import React, {useEffect, useMemo, useState} from 'react';
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import {STORE_COLLECTIONS} from '../data/catalogData';
import {formatMoney} from '../utils/currency';
import {BrandMark} from './BrandMark';
import {StudioImage} from './StudioImage';

const NAV_LINKS = [
  {label: 'Home', path: '/'},
  {label: 'Shop', path: '/shop'},
  {label: 'Collections', path: '/collections', hasMegaMenu: true},
  {label: 'New Arrivals', path: '/new-arrivals'},
  {label: 'Best Sellers', path: '/best-sellers'},
  {label: 'About', path: '/about'},
  {label: 'Contact', path: '/contact'},
];

export function Navbar() {
  const {
    currentPath,
    navigate,
    settings,
    products,
    cartCount,
    setCartDrawerOpen,
    wishlistIds,
    user,
    isAdmin,
  } = useStore();

  const [announcementDismissed, setAnnouncementDismissed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!mobileMenuOpen && !megaMenuOpen && !searchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setMegaMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen, megaMenuOpen, searchOpen]);

  const pathname = currentPath.split('?')[0] || '/';

  const searchSuggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.collection.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q),
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <header
      className="sticky top-0 z-40 border-b border-[#E2DDD3] bg-[#F8F6F2]/95 backdrop-blur-md"
      onMouseLeave={() => setMegaMenuOpen(false)}
    >
      {/* Slim Dismissible Announcement Bar (<= 36px) */}
      {settings.announcementVisible && !announcementDismissed && (
        <div className="relative flex min-h-[34px] items-center justify-center bg-[#161513] px-10 py-1.5 text-center text-[11px] tracking-[0.08em] text-[#F8F6F2]">
          <p className="truncate">{settings.announcementText}</p>
          <button
            type="button"
            onClick={() => setAnnouncementDismissed(true)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#AFA99E] hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main 3-Zone Header */}
      <div className="mx-auto flex h-[70px] max-w-[1400px] items-center justify-between gap-4 px-5 sm:px-8">
        {/* Left: Bespoke Brand Emblem & Wordmark */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center border border-[#E2DDD3] text-[#161513] xl:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaMenuOpen(false);
              navigate('/');
            }}
            className="shrink-0 text-left focus:outline-none"
          >
            <BrandMark brandName={settings.brandName || 'VEYORA'} />
          </button>
        </div>

        {/* Center: Primary Navigation */}
        <nav className="hidden items-center gap-5 2xl:gap-7 xl:flex" aria-label="Primary">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.path;
            return (
              <div
                key={item.path}
                className="relative"
                onMouseEnter={() => {
                  if (item.hasMegaMenu) setMegaMenuOpen(true);
                  else setMegaMenuOpen(false);
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMegaMenuOpen(false);
                    navigate(item.path);
                  }}
                  className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-[12.5px] font-medium tracking-[0.06em] transition-colors ${
                    active
                      ? 'text-[#161513] underline decoration-[#8B5E34] decoration-2 underline-offset-8'
                      : 'text-[#59544C] hover:text-[#161513]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.hasMegaMenu && (
                    <ChevronDown
                      className={`h-3 w-3 transition-transform ${
                        megaMenuOpen ? 'rotate-180 text-[#8B5E34]' : ''
                      }`}
                    />
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        {/* Right: Search, Account, Wishlist, Admin, Bag */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => {
              setMegaMenuOpen(false);
              setSearchOpen((prev) => !prev);
            }}
            aria-label="Search catalog"
            className="inline-flex h-9 items-center gap-1.5 px-2 text-xs font-medium tracking-[0.06em] text-[#161513] transition-colors hover:text-[#8B5E34] whitespace-nowrap shrink-0"
          >
            <Search className="h-4 w-4" />
            <span className="hidden md:inline">Search</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaMenuOpen(false);
              navigate(user ? '/account' : '/login');
            }}
            aria-label={user ? 'Customer account' : 'Sign in'}
            className="inline-flex h-9 items-center gap-1.5 px-2 text-xs font-medium tracking-[0.06em] text-[#161513] transition-colors hover:text-[#8B5E34] whitespace-nowrap shrink-0"
          >
            <UserIcon className="h-4 w-4" />
            <span className="hidden md:inline">
              {user ? user.displayName?.split(' ')[0] || 'Account' : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaMenuOpen(false);
              navigate('/wishlist');
            }}
            aria-label="Wishlist"
            className="hidden h-9 items-center gap-1 px-2 text-xs font-medium text-[#161513] transition-colors hover:text-[#8B5E34] sm:inline-flex whitespace-nowrap shrink-0"
          >
            <Heart className="h-4 w-4" />
            {wishlistIds.length > 0 && (
              <span className="font-mono text-[11px] tabular-nums text-[#59544C]">
                {wishlistIds.length}
              </span>
            )}
          </button>

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setMegaMenuOpen(false);
                navigate('/admin');
              }}
              className="hidden h-8 items-center gap-1.5 border border-[#CFC8BA] bg-[#EFECE4] px-2.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#161513] transition-colors hover:border-[#161513] sm:inline-flex whitespace-nowrap shrink-0"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#1E4638]" />
              <span>Admin</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setMegaMenuOpen(false);
              setCartDrawerOpen(true);
            }}
            aria-label="Open shopping bag"
            className="inline-flex h-9 items-center gap-2 border border-[#161513] bg-[#161513] px-3.5 text-xs font-medium uppercase tracking-[0.1em] text-[#F8F6F2] transition-colors hover:bg-[#1E4638] hover:border-[#1E4638] whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Bag</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Collections Mega-Menu Dropdown */}
      {megaMenuOpen && (
        <div className="hidden border-t border-[#E2DDD3] bg-[#F8F6F2] px-8 py-8 shadow-lg xl:block">
          <div className="mx-auto max-w-[1380px]">
            <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
                VEYORA — Curated Material Collections
              </p>
              <button
                type="button"
                onClick={() => {
                  setMegaMenuOpen(false);
                  navigate('/collections');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.12em] text-[#161513] hover:text-[#8B5E34]"
              >
                <span>View All Collections</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-5 grid grid-cols-6 gap-4">
              {STORE_COLLECTIONS.map((col) => (
                <button
                  key={col.id}
                  type="button"
                  onClick={() => {
                    setMegaMenuOpen(false);
                    navigate(`/collections/${col.id}`);
                  }}
                  className="group border border-[#E2DDD3] bg-white p-2.5 text-left transition-colors hover:border-[#161513]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden border border-[#EFECE4]">
                    <StudioImage
                      src={col.image}
                      alt={col.name}
                      containerClassName="h-full w-full"
                      className="transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="mt-2.5 text-[10px] uppercase tracking-[0.14em] text-[#8B5E34]">
                    {col.itemLabel}
                  </p>
                  <p className="mt-0.5 font-serif text-base font-medium text-[#161513]">
                    {col.name}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Expandable Live Search Panel */}
      {searchOpen && (
        <div className="border-t border-[#E2DDD3] bg-[#F8F6F2] px-5 py-5 sm:px-8">
          <div className="mx-auto max-w-[1000px]">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-3">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#59544C]" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search acoustic monitors, saddle leather, stoneware, lighting..."
                  className="h-11 w-full border border-[#CFC8BA] bg-white pl-10 pr-4 text-sm text-[#161513] placeholder:text-[#8B8478] focus:border-[#161513] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-11 bg-[#161513] px-5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638] whitespace-nowrap"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
                className="inline-flex h-11 w-11 items-center justify-center border border-[#CFC8BA] text-[#161513] hover:bg-[#EFECE4]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#59544C]">
                {searchQuery.trim() ? 'Matching Objects' : 'Featured in Studio'}
              </p>
              {searchSuggestions.length === 0 ? (
                <p className="mt-2 text-sm text-[#59544C]">
                  No objects matched &ldquo;{searchQuery}&rdquo;. Try browsing all pieces.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {searchSuggestions.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/products/${p.slug}`);
                      }}
                      className="flex items-center gap-3 border border-[#E2DDD3] bg-white p-2 text-left transition-colors hover:border-[#161513]"
                    >
                      <StudioImage
                        src={p.images[0] || ''}
                        alt={p.title}
                        containerClassName="h-14 w-16 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#161513]">{p.title}</p>
                        <p className="mt-0.5 font-mono text-xs tabular-nums text-[#59544C]">
                          {formatMoney(p.priceCents)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex xl:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col justify-between bg-[#F8F6F2] p-6 shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-[#E2DDD3] pb-4">
                <BrandMark brandName={settings.brandName || 'VEYORA'} compact />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close mobile menu"
                  className="p-1 text-[#161513]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-6 flex flex-col gap-3 overflow-y-auto pr-1">
                {NAV_LINKS.map((item) => (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(item.path);
                    }}
                    className="flex items-center justify-between border-b border-[#EFECE4] pb-2.5 text-left text-[15px] font-medium text-[#161513]"
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#8B8478]" />
                  </button>
                ))}
                {[
                  {label: 'Search Catalog', path: '/search'},
                  {label: `Wishlist (${wishlistIds.length})`, path: '/wishlist'},
                  {label: 'Track Order', path: '/track-order'},
                  {label: 'FAQ', path: '/faq'},
                  {label: user ? 'My Account' : 'Sign In / Register', path: user ? '/account' : '/login'},
                ].map((extra) => (
                  <button
                    key={extra.path}
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate(extra.path);
                    }}
                    className="flex items-center justify-between border-b border-[#EFECE4] pb-2.5 text-left text-[14px] font-medium text-[#59544C]"
                  >
                    <span>{extra.label}</span>
                    <ArrowRight className="h-4 w-4 text-[#8B8478]" />
                  </button>
                ))}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      navigate('/admin');
                    }}
                    className="flex items-center justify-between border-b border-[#EFECE4] pb-2.5 text-left text-[15px] font-semibold text-[#1E4638]"
                  >
                    <span>Admin Dashboard</span>
                    <ShieldCheck className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="border-t border-[#E2DDD3] pt-4 text-xs text-[#59544C]">
              <p>{settings.studioAddress}</p>
              <p className="mt-1">{settings.supportEmail}</p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
