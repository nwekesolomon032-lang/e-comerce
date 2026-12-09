import React, {useState} from 'react';
import {Heart, Plus} from 'lucide-react';
import {useStore} from '../context/StoreContext';
import type {StoreProduct} from '../types/store';
import {formatMoney} from '../utils/currency';
import {StudioImage} from './StudioImage';

interface ProductCardProps {
  product: StoreProduct;
}

export function ProductCard({product}: ProductCardProps) {
  const {navigate, addToCart, wishlistIds, toggleWishlist} = useStore();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id || '',
  );
  const [hovered, setHovered] = useState(false);

  const isWishlisted = wishlistIds.includes(product.id);
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const inStock = (activeVariant?.stock ?? product.totalStock) > 0;
  const primaryImage = product.images[0] || '';
  const secondaryImage = product.images[1] || primaryImage;

  return (
    <article
      className="group flex flex-col bg-transparent transition-transform duration-300 hover:-translate-y-0.5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Visual Frame (70%+ visual dominance, uniform 4:3 aspect ratio) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border border-[#E2DDD3] bg-[#EFECE4]">
        <button
          type="button"
          onClick={() => navigate(`/products/${product.slug}`)}
          className="block h-full w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4638]"
          aria-label={`View ${product.title}`}
        >
          <StudioImage
            src={hovered && secondaryImage ? secondaryImage : primaryImage}
            alt={product.title}
            containerClassName="h-full w-full"
            className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </button>

        {/* Single crisp rectangular micro-tag (no rounded pills) */}
        {(product.badge || !inStock) && (
          <span className="pointer-events-none absolute left-3 top-3 border border-[#D4CEC2] bg-[#F8F6F2]/95 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#161513]">
            {!inStock ? 'Sold Out' : product.badge}
          </span>
        )}

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => void toggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border border-[#D4CEC2]/80 bg-[#F8F6F2]/90 text-[#161513] transition-colors hover:border-[#161513] hover:bg-white"
        >
          <Heart
            className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-[#8B5E34] text-[#8B5E34]' : ''}`}
          />
        </button>

        {/* Hover Quick-Add CTA */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 opacity-0 transition-opacity duration-200 group-hover:pointer-events-auto group-hover:opacity-100">
          <button
            type="button"
            disabled={!inStock}
            onClick={() => addToCart(product, activeVariant?.id, 1, true)}
            className="flex w-full items-center justify-center gap-2 bg-[#161513]/95 py-2.5 text-xs font-medium uppercase tracking-[0.12em] text-[#F8F6F2] backdrop-blur-sm transition-colors hover:bg-[#1E4638] disabled:cursor-not-allowed disabled:bg-[#8B8478]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{inStock ? 'Quick Add to Bag' : 'Out of Stock'}</span>
          </button>
        </div>
      </div>

      {/* Consistent Card Metadata Baseline */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between gap-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#59544C]">
              {product.category}
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#8B8478]">
              {product.sku}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate(`/products/${product.slug}`)}
            className="mt-1 block text-left text-[15px] font-semibold leading-snug text-[#161513] transition-colors hover:text-[#8B5E34]"
          >
            {product.title}
          </button>
        </div>

        <div className="mt-1 flex items-center justify-between gap-3 pt-1">
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-[14px] font-medium tabular-nums text-[#161513]">
              {formatMoney(product.priceCents)}
            </span>
            {product.compareAtCents > product.priceCents && (
              <span className="font-mono text-[12px] tabular-nums text-[#8B8478] line-through">
                {formatMoney(product.compareAtCents)}
              </span>
            )}
          </div>

          {product.variants.length > 0 && (
            <div className="flex items-center gap-1.5" aria-label="Available finishes">
              {product.variants.slice(0, 4).map((variant) => (
                <button
                  key={variant.id}
                  type="button"
                  title={variant.name}
                  onClick={() => setSelectedVariantId(variant.id)}
                  aria-label={`Select ${variant.name}`}
                  className={`h-3.5 w-3.5 rounded-full border transition-transform ${
                    activeVariant?.id === variant.id
                      ? 'scale-110 border-[#161513] ring-1 ring-[#161513] ring-offset-1 ring-offset-[#F8F6F2]'
                      : 'border-[#CFC8BA]'
                  }`}
                  style={{backgroundColor: variant.colorHex || '#8B5E34'}}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
