import React, {useMemo} from 'react';
import {Heart, ShoppingBag, Trash2} from 'lucide-react';
import {Breadcrumbs} from '../components/Breadcrumbs';
import {StudioImage} from '../components/StudioImage';
import {useStore} from '../context/StoreContext';
import {formatMoney, formatMoneyExact} from '../utils/currency';

export function WishlistPage() {
  const {
    products,
    wishlistIds,
    toggleWishlist,
    addToCart,
    navigate,
    user,
    showToast,
  } = useStore();

  const savedProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds],
  );

  const totalValueCents = useMemo(
    () => savedProducts.reduce((sum, p) => sum + p.priceCents, 0),
    [savedProducts],
  );

  const handleAddAllToBag = () => {
    let addedCount = 0;
    for (const prod of savedProducts) {
      if (prod.totalStock > 0) {
        addToCart(prod, prod.variants[0]?.id, 1, false);
        addedCount += 1;
      }
    }
    if (addedCount > 0) {
      showToast(`Added ${addedCount} saved ${addedCount === 1 ? 'piece' : 'pieces'} to your bag`);
    } else {
      showToast('No in-stock items available to add.');
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] px-5 py-10 sm:px-8 lg:py-14">
      <Breadcrumbs items={[{label: 'Wishlist'}]} className="mb-6" />

      <div className="flex flex-col justify-between gap-4 border-b border-[#E2DDD3] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#8B5E34]">
            Saved Editions
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#161513] sm:text-5xl">
            Wishlist
          </h1>
          <p className="mt-3 text-sm text-[#59544C]">
            {savedProducts.length === 0
              ? 'Save acoustic hardware, leather goods, lighting, and stoneware while exploring VEYORA.'
              : `${savedProducts.length} saved ${savedProducts.length === 1 ? 'object' : 'objects'} · Combined studio value ${formatMoneyExact(totalValueCents)}`}
          </p>
        </div>

        {savedProducts.length > 0 && (
          <button
            type="button"
            onClick={handleAddAllToBag}
            className="inline-flex items-center gap-2 bg-[#161513] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638] whitespace-nowrap self-start sm:self-auto"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Add Available to Bag</span>
          </button>
        )}
      </div>

      {!user && savedProducts.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border border-[#CFC8BA] bg-[#EFECE4] p-4 text-xs text-[#59544C]">
          <span>
            Your wishlist is saved locally in this browser. Sign in to sync saved editions across devices.
          </span>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="border border-[#161513] px-4 py-1.5 font-medium uppercase tracking-[0.12em] text-[#161513] hover:bg-[#161513] hover:text-[#F8F6F2]"
          >
            Sign In to Sync
          </button>
        </div>
      )}

      {savedProducts.length === 0 ? (
        <div className="mt-12 border border-[#E2DDD3] bg-white px-6 py-20 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#CFC8BA]" />
          <h2 className="mt-4 font-serif text-3xl font-medium text-[#161513]">
            Your wishlist is empty
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#59544C]">
            Tap the heart icon on any piece in the catalog to bookmark editions for your space.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="bg-[#161513] px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F8F6F2] hover:bg-[#1E4638]"
            >
              Browse Catalog
            </button>
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="border border-[#CFC8BA] px-7 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#161513] hover:border-[#161513]"
            >
              Explore Collections
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {savedProducts.map((product) => {
            const firstVariant = product.variants[0];
            const inStock = product.totalStock > 0;

            return (
              <article
                key={product.id}
                className="flex flex-col justify-between border border-[#E2DDD3] bg-white"
              >
                <div>
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${product.slug}`)}
                    className="block aspect-[4/3] w-full overflow-hidden border-b border-[#EFECE4]"
                  >
                    <StudioImage
                      src={product.images[0] || ''}
                      alt={product.title}
                      containerClassName="h-full w-full"
                    />
                  </button>

                  <div className="p-5">
                    <div className="flex items-center justify-between text-[11px] text-[#59544C]">
                      <span className="uppercase tracking-[0.12em]">{product.collection}</span>
                      <span className="font-mono">{product.sku}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/products/${product.slug}`)}
                      className="mt-1.5 block text-left font-serif text-2xl font-medium text-[#161513] hover:text-[#8B5E34]"
                    >
                      {product.title}
                    </button>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#59544C]">
                      {product.shortDesc}
                    </p>

                    <div className="mt-4 flex items-baseline justify-between">
                      <span className="font-mono text-base font-medium tabular-nums text-[#161513]">
                        {formatMoney(product.priceCents)}
                      </span>
                      <span
                        className={`font-mono text-[11px] ${
                          inStock ? 'text-[#1E4638]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {inStock ? `${product.totalStock} available` : 'Sold Out'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-[#EFECE4] p-4">
                  <button
                    type="button"
                    disabled={!inStock}
                    onClick={() => addToCart(product, firstVariant?.id, 1, true)}
                    className="flex-1 bg-[#161513] py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] hover:bg-[#1E4638] disabled:bg-[#8B8478]"
                  >
                    {inStock ? 'Move to Bag' : 'Out of Stock'}
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleWishlist(product.id)}
                    aria-label={`Remove ${product.title} from wishlist`}
                    className="flex h-10 w-10 items-center justify-center border border-[#CFC8BA] text-[#59544C] hover:border-[#B91C1C] hover:text-[#B91C1C]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
