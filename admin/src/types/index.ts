export type DimensionUnit = 'ft' | 'in' | 'cm';

export interface BannerDimension {
  width: number;
  height: number;
  unit: DimensionUnit;
  aspectRatio: number;
}

export interface DimensionPreset {
  id: string;
  label: string;
  width: number;
  height: number;
  unit: DimensionUnit;
  recommendedFor?: string;
  popular?: boolean;
}

export interface MaterialOption {
  id: string;
  name: string;
  gsm: string;
  pricePerSqFt: number;
  description: string;
  badge?: string;
  outdoorLifespan: string;
}

export interface QualityOption {
  id: string;
  name: string;
  dpi: number;
  multiplier: number;
  description: string;
}

export interface FinishingOption {
  id: string;
  name: string;
  pricePerUnit: number;
  isPerLinearFt?: boolean;
  description: string;
  defaultChecked?: boolean;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: string;
  image: string;
  productCount: number;
  badge?: string;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  shortDescription: string;
  longDescription: string;
  startingPrice: number;
  startingPriceUnit: string;
  defaultDimension: BannerDimension;
  dimensionPresets: DimensionPreset[];
  materialOptions: MaterialOption[];
  qualityOptions: QualityOption[];
  finishingOptions: FinishingOption[];
  features: string[];
  specs: { label: string; value: string }[];
  images: string[];
  isPopular?: boolean;
  isNew?: boolean;
  isDesignable?: boolean;
  isActive?: boolean;
  rating: number;
  reviewCount: number;
}

export type TemplateCategory =
  | 'ai-generated'
  | 'wedding'
  | 'birthday'
  | 'shop-opening'
  | 'school-admission'
  | 'coaching'
  | 'hospital'
  | 'political'
  | 'religious'
  | 'festival'
  | 'standee';

export interface BannerTemplate {
  id: string;
  title: string;
  slug: string;
  category: TemplateCategory;
  categoryLabel: string;
  image: string;
  dimensions: BannerDimension;
  description: string;
  tags: string[];
  isAiGenerated?: boolean;
  isPopular?: boolean;
  isActive?: boolean;
  createdAt?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'ai-banners' | 'flex-banners' | 'standees' | 'shop-boards' | 'glow-sign';
  categoryLabel: string;
  image: string;
  aspectRatio: string;
  description: string;
  clientOrLocation: string;
  isAiGenerated?: boolean;
  tags: string[];
  featured?: boolean;
  createdAt?: string;
}

export interface UploadedFileItem {
  id: string;
  name: string;
  size: number;
  url: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productTitle: string;
  productCategory: string;
  thumbnail: string;
  templateId?: string;
  templateTitle?: string;
  dimensions: BannerDimension;
  areaInSqFt: number;
  material: MaterialOption;
  quality: QualityOption;
  selectedFinishings: FinishingOption[];
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  // Modern image upload fields
  referenceImage?: {
    name: string;
    url: string;
    isAiGenerated?: boolean;
    note?: string;
  };
  customerUploadedPhotos: UploadedFileItem[];
  bannerTextContent?: string;
  specialInstructions?: string;
  createdAt: string;
}

export interface ShippingAddress {
  fullName: string;
  phoneNumber: string;
  alternatePhone?: string;
  addressLine: string;
  landmark?: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
  isStorePickup: boolean;
}

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'printing'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'paid' | 'refunded';

export type PaymentMethod = 'cod' | 'upi_qr' | 'netbanking' | 'pay_at_store';

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  customer: {
    id?: string;
    name: string;
    email: string;
    phone: string;
    businessName?: string;
    gstin?: string;
  };
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  gstAmount: number;
  shippingFee: number;
  discount: number;
  grandTotal: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  estimatedDeliveryDate: string;
  notes?: string;
  priority?: 'normal' | 'urgent';
  assignedOperator?: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  businessName?: string;
  gstin?: string;
  totalOrders: number;
  totalSpent: number;
  savedAddresses: ShippingAddress[];
  registeredAt: string;
  status: 'active' | 'blocked';
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'super_admin' | 'production_manager' | 'prepress_designer';
  roleLabel: string;
  avatar: string;
  token: string;
}

export interface ShopSettings {
  name: string;
  shortName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: {
    street: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
    country: string;
    landmark: string;
  };
  gstin: string;
  pricing: {
    baseRatePerSqFt: number;
    starFlexRatePerSqFt: number;
    backlitRatePerSqFt: number;
    vinylRatePerSqFt: number;
    minimumOrderAmount: number;
    gstPercentage: number;
  };
  upi: {
    vpa: string;
    merchantName: string;
  };
  notifications: {
    whatsappOrderAlerts: boolean;
    emailAlerts: boolean;
    soundAlerts: boolean;
  };
}
