import { Product, DimensionPreset, MaterialOption, QualityOption, FinishingOption } from '../types';
import { apiClient } from './api';

export const STANDARD_DIMENSION_PRESETS: DimensionPreset[] = [
  { id: '2x3', label: '2 × 3 ft', width: 2, height: 3, unit: 'ft', recommendedFor: 'Small shop notices, door signs' },
  { id: '3x4', label: '3 × 4 ft', width: 3, height: 4, unit: 'ft', recommendedFor: 'Birthday parties, entry gates', popular: true },
  { id: '4x6', label: '4 × 6 ft', width: 4, height: 6, unit: 'ft', recommendedFor: 'Shop front boards, coaching admission', popular: true },
  { id: '4x8', label: '4 × 8 ft', width: 4, height: 8, unit: 'ft', recommendedFor: 'Roadside hoardings, political greetings' },
  { id: '6x10', label: '6 × 10 ft', width: 6, height: 10, unit: 'ft', recommendedFor: 'Grand stage backdrop, marriage hall' },
  { id: '3x2-h', label: '3 × 2 ft (Landscape)', width: 3, height: 2, unit: 'ft', recommendedFor: 'Counter banners, desk signs' },
  { id: '6x3-h', label: '6 × 3 ft (Horizontal)', width: 6, height: 3, unit: 'ft', recommendedFor: 'Overhead shop shutter boards' },
  { id: '8x4-h', label: '8 × 4 ft (Horizontal)', width: 8, height: 4, unit: 'ft', recommendedFor: 'Main highway hoardings, hospital branding' },
];

export const STANDARD_MATERIAL_OPTIONS: MaterialOption[] = [
  {
    id: 'normal-flex',
    name: 'Normal Flex (240 GSM)',
    gsm: '240 GSM',
    pricePerSqFt: 18,
    description: 'Cost-effective white flex media. Ideal for short term events and temporary notices.',
    outdoorLifespan: '6 to 12 months',
  },
  {
    id: 'star-flex',
    name: 'Star Flex (320 GSM Heavy)',
    gsm: '320 GSM',
    pricePerSqFt: 28,
    description: 'Heavy duty, tear-resistant star media. Vivid colors with high tensile strength.',
    badge: 'Recommended',
    outdoorLifespan: '1 to 2 years',
  },
  {
    id: 'backlit-flex',
    name: 'Backlit Translucent Flex (450 GSM)',
    gsm: '450 GSM',
    pricePerSqFt: 55,
    description: 'Specially engineered for glow sign boards and light boxes.',
    badge: 'Glow Board',
    outdoorLifespan: '2+ years',
  }
];

export const STANDARD_QUALITY_OPTIONS: QualityOption[] = [
  {
    id: 'std-720',
    name: 'Standard Commercial Print (720 DPI)',
    dpi: 720,
    multiplier: 1.0,
    description: 'Crisp readability from 4+ feet away.'
  },
  {
    id: 'hd-1440',
    name: 'Ultra HD Photo Print (1440 DPI)',
    dpi: 1440,
    multiplier: 1.25,
    description: 'Razor sharp text, smooth color gradients, and vibrant photographic portraits.'
  }
];

export const STANDARD_FINISHING_OPTIONS: FinishingOption[] = [
  {
    id: 'corner-eyelets',
    name: '4 Corner Nickel Eyelets (Grommets)',
    pricePerUnit: 20,
    description: 'Rust-proof nickel grommets on all four corners.',
    defaultChecked: true
  },
  {
    id: 'reinforced-hemming',
    name: 'Reinforced Edge Hemming',
    pricePerUnit: 30,
    description: 'Thermal double-fold borders for tear protection.'
  },
  {
    id: 'pole-pockets',
    name: 'Top & Bottom Pole Pockets',
    pricePerUnit: 40,
    description: 'Sleeves for inserting pipes or bamboo poles.'
  }
];

// Helper to normalize MongoDB Product documents
const normalizeProduct = (p: any): Product => {
  return {
    id: p._id || p.id,
    title: p.title,
    slug: p.slug || p._id,
    categoryId: p.categoryId || 'flex-banner-printing',
    categoryName: p.categoryName || 'Flex Banner Printing',
    shortDescription: p.shortDescription || '',
    longDescription: p.longDescription || '',
    startingPrice: p.startingPrice || 18,
    startingPriceUnit: p.startingPriceUnit || 'per sq.ft',
    defaultDimension: p.defaultDimension || { width: 4, height: 3, unit: 'ft', aspectRatio: 4 / 3 },
    dimensionPresets: p.dimensionPresets?.length ? p.dimensionPresets : STANDARD_DIMENSION_PRESETS,
    materialOptions: p.materialOptions?.length ? p.materialOptions : STANDARD_MATERIAL_OPTIONS,
    qualityOptions: p.qualityOptions?.length ? p.qualityOptions : STANDARD_QUALITY_OPTIONS,
    finishingOptions: p.finishingOptions?.length ? p.finishingOptions : STANDARD_FINISHING_OPTIONS,
    features: p.features || ['High Quality Print', 'Fast Kushinagar Dispatch'],
    specs: p.specs || [{ label: 'Origin', value: 'Kushinagar, Uttar Pradesh' }],
    images: p.images?.length ? p.images : ['https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80'],
    isPopular: !!p.isPopular,
    isDesignable: p.isDesignable !== false,
    rating: p.rating || 4.9,
    reviewCount: p.reviewCount || 100
  };
};

export const productsService = {
  // Fetch all active products dynamically from MongoDB backend
  async getProducts(): Promise<Product[]> {
    try {
      const res = await apiClient.get('/products');
      if (res.data?.products && Array.isArray(res.data.products)) {
        return res.data.products.map(normalizeProduct);
      }
      return [];
    } catch (e) {
      console.warn('[Products Service] Failed to fetch products from backend:', e);
      return [];
    }
  },

  // Fetch featured / popular products for the Homepage
  async getFeaturedProducts(): Promise<Product[]> {
    try {
      const res = await apiClient.get('/products');
      if (res.data?.products && Array.isArray(res.data.products)) {
        const normalized = res.data.products.map(normalizeProduct);
        const popular = normalized.filter((p: Product) => p.isPopular);
        // If some products are marked popular, return them; otherwise return all available products
        return popular.length > 0 ? popular : normalized;
      }
      return [];
    } catch (e) {
      console.warn('[Products Service] Failed to fetch featured products:', e);
      return [];
    }
  },

  // Fetch single product by slug or id
  async getProductBySlug(slug: string): Promise<Product | undefined> {
    try {
      const res = await apiClient.get(`/products/${slug}`);
      if (res.data?.product) {
        return normalizeProduct(res.data.product);
      }
    } catch (e) {
      console.warn(`[Products Service] Failed to fetch product for slug "${slug}":`, e);
    }
    return undefined;
  },

  // Fetch product by ID
  async getProductById(id: string): Promise<Product | undefined> {
    return productsService.getProductBySlug(id);
  },

  // Fetch products filtered by category
  async getProductsByCategory(categoryId: string): Promise<Product[]> {
    try {
      const res = await apiClient.get(`/products?category=${encodeURIComponent(categoryId)}`);
      if (res.data?.products && Array.isArray(res.data.products)) {
        return res.data.products.map(normalizeProduct);
      }
      return [];
    } catch (e) {
      console.warn(`[Products Service] Failed to fetch products for category "${categoryId}":`, e);
      return [];
    }
  }
};
