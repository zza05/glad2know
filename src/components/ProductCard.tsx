import React from 'react';
import { motion } from 'motion/react';
import { ShoppingBag, Star, Sparkles, Check } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
 const discountPercent = product.original_price
  ? Math.round(
      ((product.original_price - product.price) /
        product.original_price) *
        100
    )
  : 0;

  return (
    <motion.div
  whileHover={{ y: -8 }}
  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
  className="
    group
    relative
    flex
    flex-col
    overflow-hidden
    rounded-[30px]
    border
    border-rose-100/60
    bg-white
    shadow-sm
    hover:shadow-2xl
    hover:shadow-rose-100/50
    hover:border-rose-200
    transition-all
    duration-500
  "
  id={`product-card-${product.id}`}
>
      {/* Discount Badge */}
      {discountPercent > 0 && (
        <span className="absolute top-3 left-3 z-10 rounded-full bg-rose-500 px-2.5 py-1 text-xs font-bold text-white shadow-xs">
          Hemat {discountPercent}%
        </span>
      )}

      {/* Category Tag */}
      <span className="absolute top-3 right-3 z-10 rounded-full bg-black/60 backdrop-blur-xs px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase text-white">
        {product.category === 'makeup' ? '💄 Makeup' : '🧴 Skincare'}
      </span>

      {/* Product Image */}
     <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-rose-50 to-pink-50">

  <img
    src={product.image}
    alt={product.name}
    referrerPolicy="no-referrer"
    className="
      h-full
      w-full
      object-cover
      object-center
      transition-transform
      duration-700
      group-hover:scale-110
    "
  />

  <div className="absolute top-4 left-4">

    <span
      className="
      rounded-full
      bg-white/90
      backdrop-blur
      px-3
      py-1
      text-xs
      font-bold
      text-rose-500
      shadow-sm
    "
    >
      Recommended
    </span>

  </div>

</div>

      {/* Product Content Wrapper */}
      <div className="flex flex-1 flex-col p-5">
        {/* Subtitle / Spec */}
        <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-rose-400">
          {product.tag}
        </span>

<span className="text-[11px] uppercase tracking-wider font-bold text-rose-400">
  {product.category}
</span>

        {/* Product Title */}
        <h3 className="mt-2 line-clamp-2 text-2xl font-black text-red-600">
  TEST - {product.name}
        </h3>

        {/* Rating and Sales */}
        <div className="mt-2 flex items-center space-x-1.5">
          <div className="flex items-center text-amber-400">
            <Star className="h-3.5 w-3.5 fill-current" />
            <span className="ml-1 text-xs font-bold text-gray-700">{product.rating || '4.8'}</span>
          </div>
          <span className="text-gray-300">•</span>
          <span className="text-xs font-medium text-gray-500">
  {product.buy_count || '100'}+ pengguna
</span>
        </div>

        {/* Active Ingredients Tags */}
        <div className="mt-3 flex flex-wrap gap-1">
  {JSON.parse(product.active_ingredients || "[]").map(
    (ing: string, idx: number) => (
      <span
        key={idx}
        className="inline-flex items-center rounded-md bg-rose-50/75 px-2 py-0.5 text-[10px] font-semibold text-rose-600 border border-rose-100/50"
      >
        <Sparkles className="mr-0.5 h-2.5 w-2.5" />
        {ing}
      </span>
    )
  )}
</div>

        {/* Benefits bullets */}
        <ul className="mt-4 flex-1 space-y-1">
  {JSON.parse(product.benefits || "[]")
    .slice(0, 2)
    .map((benefit: string, idx: number) => (
      <li
        key={idx}
        className="flex items-start text-xs text-gray-600"
      >
        <Check className="mr-1.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
        <span className="line-clamp-1">
          {benefit}
        </span>
      </li>
    ))}
</ul>

        {/* Divider */}
        <hr className="my-4 border-rose-50" />

        {/* Pricing & Shopee Routing Action */}
        <div className="flex items-center justify-between mt-auto">
          <div>
            <div className="flex items-baseline space-x-1">
              <span className="text-sm font-mono text-gray-400">Rp</span>
              <span className="text-lg font-extrabold text-gray-900">
                {product.price.toLocaleString('id-ID')}
              </span>
            </div>
            {product.original_price && (
  <p className="text-[10px] text-gray-400 line-through">
    Rp {product.original_price.toLocaleString('id-ID')}
  </p>
)}
          </div>

          <a
            href={product.shopee_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center space-x-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition-all hover:bg-orange-600 hover:scale-[1.03] active:scale-95"
            id={`buy-shopee-${product.id}`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Shopee</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
}
