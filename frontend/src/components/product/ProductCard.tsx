import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Star, ArrowRight, Upload } from 'lucide-react';
import { Product } from '../../types';
import { formatINR } from '../../utils/pricing';
import { Badge } from '../common/Badge';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const navigate = useNavigate();

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 shadow-soft hover:shadow-card transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1">
      {/* Product Image & Badges */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={product.images[0]}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Category & Popular Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="bg-navy-950/80 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
            {product.categoryName}
          </span>
          {product.isPopular && (
            <Badge variant="secondary" size="sm">
              Popular
            </Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Rating */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
            <div className="flex items-center text-amber-500">
              <Star className="w-3.5 h-3.5 fill-current" />
            </div>
            <span className="font-semibold text-slate-700">{product.rating}</span>
            <span>({product.reviewCount} orders)</span>
          </div>

          {/* Title */}
          <Link to={`/products/${product.slug}`}>
            <h3 className="font-heading font-bold text-base text-navy-950 hover:text-brand-orange transition-colors line-clamp-1">
              {product.title}
            </h3>
          </Link>

          {/* Description */}
          <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        {/* Pricing & CTA Actions */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <div className="flex items-baseline justify-between mb-3.5">
            <div>
              <span className="text-[11px] text-slate-400 block font-medium">Starting from</span>
              <span className="text-lg font-heading font-black text-navy-950">
                {formatINR(product.startingPrice)}
              </span>
              <span className="text-[11px] text-slate-500 ml-1">
                {product.startingPriceUnit}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to={`/products/${product.slug}`}
              className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-slate-200 hover:border-navy-800 text-slate-700 hover:text-navy-900 text-xs font-semibold bg-white hover:bg-slate-50 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </Link>

            <Link
              to={`/order-banner?product=${product.id}&w=${product.defaultDimension.width}&h=${product.defaultDimension.height}&unit=${product.defaultDimension.unit}`}
              className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-lg bg-brand-orange hover:bg-brand-orangeDark text-white text-xs font-semibold shadow-sm hover:shadow transition"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Order Now</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
