import { ProductCategory } from '../types';
import { mockDelay } from './api';

export const MOCK_CATEGORIES: ProductCategory[] = [
  {
    id: 'flex-banner',
    name: 'Flex Banner Printing',
    slug: 'flex-banner-printing',
    description: 'All-weather outdoor promotional banners, star flex, normal flex, and backlit hoardings.',
    iconName: 'Image',
    image: 'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=600&q=80',
    productCount: 8,
    badge: 'Best Seller'
  },
  {
    id: 'vinyl-sticker',
    name: 'Vinyl Sticker Printing',
    slug: 'vinyl-sticker-printing',
    description: 'High-resolution waterproof vinyl stickers, clear stickers, floor graphics, and vehicle wraps.',
    iconName: 'Layers',
    image: 'https://images.unsplash.com/photo-1572945553315-ea8196620ca9?auto=format&fit=crop&w=600&q=80',
    productCount: 6,
    badge: 'Waterproof'
  },
  {
    id: 'standee-printing',
    name: 'Standee Printing',
    slug: 'standee-printing',
    description: 'Luxury aluminium roll-up standees (6x2.5 ft & 6x3 ft) for conferences, shops, and clinics.',
    iconName: 'Maximize2',
    image: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?auto=format&fit=crop&w=600&q=80',
    productCount: 4,
    badge: 'Events & Expos'
  },
  {
    id: 'shop-signboard',
    name: 'Shop Signboard',
    slug: 'shop-signboard',
    description: 'Glow sign board boxes, LED acrylic 3D letters, ACP elevation boards for retail shops.',
    iconName: 'Store',
    image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=600&q=80',
    productCount: 5,
    badge: 'Commercial'
  },
  {
    id: 'visiting-cards',
    name: 'Visiting Cards',
    slug: 'visiting-cards',
    description: 'Premium business cards with matte velvet lamination, gold foil embossing, and spot UV.',
    iconName: 'CreditCard',
    image: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=600&q=80',
    productCount: 7,
    badge: '350 GSM'
  },
  {
    id: 'pamphlets',
    name: 'Pamphlets & Handbills',
    slug: 'pamphlets-handbills',
    description: 'Newspaper insertion pamphlets, single color handbills, and color flyers for mass local publicity.',
    iconName: 'FileText',
    image: 'https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=600&q=80',
    productCount: 5,
    badge: 'Bulk Discount'
  },
  {
    id: 'brochures',
    name: 'Brochures & Catalogs',
    slug: 'brochures-catalogs',
    description: 'Glossy Bi-fold & Tri-fold corporate brochures on 170/250 GSM imported art paper.',
    iconName: 'BookOpen',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80',
    productCount: 4
  },
  {
    id: 'wedding-banners',
    name: 'Wedding Banners',
    slug: 'wedding-banners',
    description: 'Royal Vivah Samaroh entry gate flex banners, Shubh Vivah stages, and personalized photo boards.',
    iconName: 'Heart',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80',
    productCount: 9,
    badge: 'Trending'
  },
  {
    id: 'birthday-banners',
    name: 'Birthday Banners',
    slug: 'birthday-banners',
    description: 'Vibrant 1st birthday photo banners, cartoon themes, and celebratory photo backdrop flex.',
    iconName: 'Gift',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=600&q=80',
    productCount: 8
  },
  {
    id: 'business-promotion',
    name: 'Business Promotion Banners',
    slug: 'business-promotion-banners',
    description: 'Coaching institutes, hospital & clinic ads, festive discounts, and political abhinandan hoardings.',
    iconName: 'TrendingUp',
    image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80',
    productCount: 12,
    badge: 'High Demand'
  }
];

export const categoriesService = {
  async getCategories(): Promise<ProductCategory[]> {
    return mockDelay(MOCK_CATEGORIES, 200);
  },
  async getCategoryBySlug(slug: string): Promise<ProductCategory | undefined> {
    return mockDelay(MOCK_CATEGORIES.find(c => c.slug === slug), 150);
  },
  async getCategoryById(id: string): Promise<ProductCategory | undefined> {
    return mockDelay(MOCK_CATEGORIES.find(c => c.id === id), 150);
  }
};
