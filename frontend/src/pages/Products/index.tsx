import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, 
  SlidersHorizontal, 
  Layers, 
  Sparkles, 
  X, 
  ArrowUpDown,
  Filter
} from 'lucide-react';
import { Product, ProductCategory } from '../../types';
import { productsService } from '../../services/products.service';
import { categoriesService } from '../../services/categories.service';
import { ProductCard } from '../../components/product/ProductCard';

export const ProductsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category') || 'all';

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter & Search states
  const [selectedCategory, setSelectedCategory] = useState<string>(categoryParam);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'popularity' | 'price-low' | 'price-high' | 'rating'>('popularity');
  const [onlyDesignable, setOnlyDesignable] = useState<boolean>(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState<boolean>(false);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prods, cats] = await Promise.all([
          productsService.getProducts(),
          categoriesService.getCategories()
        ]);
        setProducts(prods);
        setCategories(cats);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleCategoryChange = (catId: string) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', catId);
    }
    setSearchParams(searchParams);
  };

  const clearAllFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setSortBy('popularity');
    setOnlyDesignable(false);
    searchParams.delete('category');
    setSearchParams(searchParams);
  };

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Category filter
    if (selectedCategory && selectedCategory !== 'all') {
      result = result.filter(
        (p) => p.categoryId === selectedCategory || p.slug === selectedCategory
      );
    }

    // Designable filter
    if (onlyDesignable) {
      result = result.filter((p) => p.isDesignable);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.shortDescription.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q)
      );
    }

    // Sorting
    switch (sortBy) {
      case 'price-low':
        result.sort((a, b) => a.startingPrice - b.startingPrice);
        break;
      case 'price-high':
        result.sort((a, b) => b.startingPrice - a.startingPrice);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'popularity':
      default:
        result.sort((a, b) => (b.isPopular ? 1 : 0) - (a.isPopular ? 1 : 0));
        break;
    }

    return result;
  }, [products, selectedCategory, onlyDesignable, searchQuery, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Page Header */}
      <div className="mb-8 border-b border-slate-200 pb-6">
        <h1 className="font-heading font-black text-2xl sm:text-4xl text-navy-950 tracking-tight">
          Commercial Printing Products
        </h1>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">
          Browse our complete catalog of flex banners, standees, vinyl graphics, glow signboards, visiting cards, and promotional materials in Kushinagar.
        </p>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* =========================================================================
            DESKTOP SIDEBAR FILTERS
            ========================================================================= */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-soft space-y-6 sticky top-28">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="font-heading font-bold text-sm text-navy-950 flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-orange" />
                Categories
              </span>
              {(selectedCategory !== 'all' || searchQuery || onlyDesignable) && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs text-brand-orange hover:underline font-semibold"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Category Buttons List */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => handleCategoryChange('all')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                  selectedCategory === 'all'
                    ? 'bg-navy-900 text-white font-semibold shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>All Printing Products</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  selectedCategory === 'all' ? 'bg-navy-800 text-slate-300' : 'bg-slate-100 text-slate-500'
                }`}>
                  {products.length}
                </span>
              </button>

              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition text-left ${
                      isSelected
                        ? 'bg-navy-900 text-white font-semibold shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="truncate pr-2">{cat.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isSelected ? 'bg-navy-800 text-slate-300' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {cat.productCount}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Feature Filter (Online Designable) */}
            <div className="pt-4 border-t border-slate-100">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyDesignable}
                  onChange={(e) => setOnlyDesignable(e.target.checked)}
                  className="w-4 h-4 rounded text-brand-orange focus:ring-brand-orange border-slate-300"
                />
                <span className="text-xs text-slate-700 font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-orange" />
                  Online Designable Only
                </span>
              </label>
            </div>

            {/* Kushinagar Factory Help Card */}
            <div className="bg-navy-50 rounded-xl p-3.5 border border-navy-100 text-xs text-navy-900 space-y-2">
              <p className="font-semibold text-navy-950">Looking for Custom Sizes?</p>
              <p className="text-[11px] text-slate-600">
                Any width and height up to 50 feet available with same-day printing.
              </p>
              <a
                href="tel:+919876543210"
                className="inline-block text-[11px] font-bold text-brand-orange hover:underline"
              >
                Call Factory: +91 98765 43210 →
              </a>
            </div>
          </div>
        </aside>

        {/* =========================================================================
            PRODUCTS CONTENT COLUMN
            ========================================================================= */}
        <main className="lg:col-span-9 space-y-6">
          {/* Top Search, Sort and Filter Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-soft flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search flex, standees, cards..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-9 py-2 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-800 transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Right: Sort Dropdown & Mobile Filter Button */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              {/* Mobile Filter Toggle */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                className="lg:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-slate-50"
              >
                <Filter className="w-3.5 h-3.5 text-brand-orange" />
                <span>Filters</span>
              </button>

              {/* Sort By Dropdown */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-500 hidden sm:inline">Sort:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-navy-800"
                >
                  <option value="popularity">Most Popular</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Mobile Filter Drawer */}
          {mobileFilterOpen && (
            <div className="lg:hidden bg-white rounded-2xl border border-slate-200 p-4 space-y-3 shadow-md animate-in slide-in-from-top-2">
              <div className="flex items-center justify-between border-b pb-2">
                <span className="font-bold text-xs text-navy-950">Select Category</span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="text-xs text-slate-500"
                >
                  Close
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    handleCategoryChange('all');
                    setMobileFilterOpen(false);
                  }}
                  className={`text-xs px-2.5 py-1 rounded-lg ${
                    selectedCategory === 'all'
                      ? 'bg-navy-900 text-white font-semibold'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  All Products
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      handleCategoryChange(c.id);
                      setMobileFilterOpen(false);
                    }}
                    className={`text-xs px-2.5 py-1 rounded-lg ${
                      selectedCategory === c.id
                        ? 'bg-navy-900 text-white font-semibold'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active Category Header & Count */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>
              Showing <strong className="text-slate-800">{filteredProducts.length}</strong> items
              {selectedCategory !== 'all' && (
                <span> in <em>"{categories.find(c => c.id === selectedCategory)?.name || selectedCategory}"</em></span>
              )}
            </span>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 bg-slate-100 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            /* Empty State */
            <div className="bg-white rounded-2xl border border-slate-200/90 p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="font-heading font-bold text-lg text-navy-950">
                No matching printing products found
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                We couldn't find any products matching your current filters. Try searching with different keywords or resetting filters.
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1.5 bg-navy-900 text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-navy-800 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
