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
  minDimensions?: { width: number; height: number; unit: DimensionUnit };
  maxDimensions?: { width: number; height: number; unit: DimensionUnit };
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
  rating: number;
  reviewCount: number;
}

export interface BannerTemplate {
  id: string;
  title: string;
  slug: string;
  category: 'ai-generated' | 'wedding' | 'birthday' | 'shop-opening' | 'school-admission' | 'coaching' | 'hospital' | 'political' | 'religious' | 'festival' | 'standee';
  categoryLabel: string;
  image: string;
  dimensions: BannerDimension;
  dimensionPresets?: DimensionPreset[];
  description: string;
  tags: string[];
  isAiGenerated?: boolean;
  isPopular?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  categoryLabel: string;
  image: string;
  aspectRatio: string;
  description: string;
  clientOrLocation: string;
  isAiGenerated?: boolean;
  tags: string[];
}

export interface UploadedFileItem {
  id: string;
  name: string;
  size: number;
  url: string;
}

export interface CartItem {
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
  bannerTextContent?: string; // Text details for Kushinagar printer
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

export type OrderStatus = 'placed' | 'confirmed' | 'printing' | 'dispatched' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  items: CartItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  gstAmount: number;
  shippingFee: number;
  discount: number;
  grandTotal: number;
  paymentMethod: 'cod' | 'upi_qr' | 'netbanking' | 'pay_at_store';
  paymentStatus: 'pending' | 'paid';
  orderStatus: OrderStatus;
  estimatedDeliveryDate: string;
  notes?: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  businessName?: string;
  gstin?: string;
  savedAddresses: ShippingAddress[];
}
