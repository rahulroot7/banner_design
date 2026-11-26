import { Order, BannerTemplate, GalleryItem, Product, Customer } from '../types';

// Everything blank to start fresh from Admin Panel
export const INITIAL_ORDERS: Order[] = [];

export const INITIAL_TEMPLATES: BannerTemplate[] = [];

export const INITIAL_GALLERY: GalleryItem[] = [];

export const INITIAL_CUSTOMERS: Customer[] = [];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'flx-001',
    title: 'Heavy Duty Star Flex Banner (320 GSM)',
    slug: 'heavy-duty-star-flex-banner',
    categoryId: 'flex-banner-printing',
    categoryName: 'Flex Banner Printing',
    shortDescription: 'Premium gloss Star Flex vinyl for outdoor shop boards, political hoardings, and wedding gates.',
    longDescription: 'Our flagship Star Flex media printed with eco-solvent outdoor inks engineered for harsh Indian summers, torrential monsoon rains, and dusty environments. Features thick 320 GSM polyester weave with brilliant color saturation.',
    startingPrice: 18,
    startingPriceUnit: 'per sq.ft',
    defaultDimension: { width: 4, height: 3, unit: 'ft', aspectRatio: 4 / 3 },
    dimensionPresets: [
      { id: 'dim-2x3', label: '2 × 3 ft', width: 2, height: 3, unit: 'ft' },
      { id: 'dim-3x4', label: '3 × 4 ft', width: 3, height: 4, unit: 'ft' },
      { id: 'dim-4x6', label: '4 × 6 ft', width: 4, height: 6, unit: 'ft', popular: true },
      { id: 'dim-4x8', label: '4 × 8 ft', width: 4, height: 8, unit: 'ft', popular: true },
      { id: 'dim-6x10', label: '6 × 10 ft', width: 6, height: 10, unit: 'ft' }
    ],
    materialOptions: [
      {
        id: 'normal-240',
        name: 'Normal Flex (240 GSM)',
        gsm: '240 GSM',
        pricePerSqFt: 18,
        description: 'Standard event flex banner',
        outdoorLifespan: '6 to 12 months'
      },
      {
        id: 'star-320',
        name: 'Star Flex Banner (320 GSM)',
        gsm: '320 GSM',
        pricePerSqFt: 28,
        description: 'High gloss heavy vinyl with vibrant inks',
        badge: 'Most Popular',
        outdoorLifespan: '1 to 2 years'
      },
      {
        id: 'backlit-450',
        name: 'Backlit Translucent Flex (450 GSM)',
        gsm: '450 GSM',
        pricePerSqFt: 55,
        description: 'Engineered for glow signboards and lightboxes',
        outdoorLifespan: '2 to 3 years'
      }
    ],
    qualityOptions: [
      {
        id: 'std-720',
        name: 'Standard Commercial Print (720 DPI)',
        dpi: 720,
        multiplier: 1.0,
        description: 'Fast drying outdoor ink suitable for viewing from 5+ feet'
      },
      {
        id: 'hd-1440',
        name: 'Ultra HD Photo Print (1440 DPI)',
        dpi: 1440,
        multiplier: 1.25,
        description: 'Razor sharp text, smooth gradients & true skin tone matching'
      }
    ],
    finishingOptions: [
      {
        id: 'corner-eyelets',
        name: 'Nickel Eyelets (Grommets)',
        pricePerUnit: 20,
        description: 'Rust-proof nickel grommets on all 4 corners',
        defaultChecked: true
      },
      {
        id: 'edge-hemming',
        name: 'Reinforced Edge Hemming',
        pricePerUnit: 30,
        description: 'Thermal double-fold borders'
      },
      {
        id: 'pole-pockets',
        name: 'Top & Bottom Pole Pockets',
        pricePerUnit: 40,
        description: 'Loops for bamboo or metal pipe mounting'
      }
    ],
    features: ['Heavy Duty 240-450 GSM', 'Waterproof & UV Stable', 'Nickel Eyelets', 'Fast Kushinagar same-day dispatch'],
    specs: [
      { label: 'Print Resolution', value: '720 DPI to 1440 DPI High Definition' },
      { label: 'Origin', value: 'Kushinagar, Uttar Pradesh' }
    ],
    images: ['https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80'],
    isPopular: true,
    isDesignable: true,
    isActive: true,
    rating: 4.9,
    reviewCount: 328
  },
  {
    id: 'stn-002',
    title: 'Roll-Up Standee with Luxury Aluminium Base',
    slug: 'rollup-standee-luxury-aluminium',
    categoryId: 'standee-printing',
    categoryName: 'Standee Printing',
    shortDescription: 'Portable 6x2.5 ft & 6x3 ft retractable roll-up banner standee with carrying bag for expos and clinics.',
    longDescription: 'Professional portable roll-up standees featuring high-grade anodized aluminium base with double support legs. The banner is printed on non-tearable matte greyback media ensuring zero curl on the sides and 100% opacity.',
    startingPrice: 850,
    startingPriceUnit: 'complete set with stand',
    defaultDimension: { width: 2.5, height: 6, unit: 'ft', aspectRatio: 2.5 / 6 },
    dimensionPresets: [
      { id: 'standee-2.5x6', label: '2.5 × 6 ft (Standard)', width: 2.5, height: 6, unit: 'ft', popular: true },
      { id: 'standee-3x6', label: '3 × 6 ft (Wide)', width: 3, height: 6, unit: 'ft' }
    ],
    materialOptions: [
      {
        id: 'greyback-380',
        name: 'Non-Tearable Greyback Matte (380 GSM)',
        gsm: '380 GSM',
        pricePerSqFt: 40,
        description: 'Anti-curl matte finish with high opacity',
        outdoorLifespan: '2 to 3 years'
      }
    ],
    qualityOptions: [
      {
        id: 'hd-1440',
        name: 'Ultra HD Photo Print (1440 DPI)',
        dpi: 1440,
        multiplier: 1.0,
        description: 'Crisp micro-text for reading up close'
      }
    ],
    finishingOptions: [],
    features: ['Anodized Aluminium base', 'Anti-curl greyback banner', 'Padded nylon carry bag'],
    specs: [{ label: 'Assembly Time', value: '30 seconds without tools' }],
    images: ['https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80'],
    isPopular: true,
    isDesignable: true,
    isActive: true,
    rating: 4.8,
    reviewCount: 142
  }
];
