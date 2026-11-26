import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
  orderNumber: string;
  customer: {
    id?: string;
    name: string;
    email: string;
    phone: string;
    businessName?: string;
    gstin?: string;
  };
  items: Array<{
    productId: string;
    productTitle: string;
    productCategory: string;
    thumbnail: string;
    templateId?: string;
    templateTitle?: string;
    dimensions: {
      width: number;
      height: number;
      unit: 'ft' | 'in' | 'cm';
      aspectRatio: number;
    };
    areaInSqFt: number;
    material: {
      id: string;
      name: string;
      gsm: string;
      pricePerSqFt: number;
      description: string;
      outdoorLifespan?: string;
    };
    quality: {
      id: string;
      name: string;
      dpi: number;
      multiplier: number;
      description: string;
    };
    selectedFinishings: Array<{
      id: string;
      name: string;
      pricePerUnit: number;
      description: string;
    }>;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    referenceImage?: {
      name: string;
      url: string;
      isAiGenerated?: boolean;
      note?: string;
    };
    customerUploadedPhotos: Array<{
      id: string;
      name: string;
      size: number;
      url: string;
    }>;
    bannerTextContent?: string;
    specialInstructions?: string;
  }>;
  shippingAddress: {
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
  };
  subtotal: number;
  gstAmount: number;
  shippingFee: number;
  discount: number;
  grandTotal: number;
  paymentMethod: 'cod' | 'upi_qr' | 'netbanking' | 'pay_at_store';
  paymentStatus: 'pending' | 'paid' | 'refunded';
  orderStatus: 'placed' | 'confirmed' | 'printing' | 'dispatched' | 'delivered' | 'cancelled';
  priority: 'normal' | 'urgent';
  assignedOperator?: string;
  notes?: string;
  estimatedDeliveryDate?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    customer: {
      id: { type: String },
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      businessName: { type: String },
      gstin: { type: String }
    },
    items: [
      {
        productId: { type: String, required: true },
        productTitle: { type: String, required: true },
        productCategory: { type: String, required: true },
        thumbnail: { type: String, required: true },
        templateId: { type: String },
        templateTitle: { type: String },
        dimensions: {
          width: { type: Number, required: true },
          height: { type: Number, required: true },
          unit: { type: String, enum: ['ft', 'in', 'cm'], default: 'ft' },
          aspectRatio: { type: Number, required: true }
        },
        areaInSqFt: { type: Number, required: true },
        material: {
          id: { type: String, required: true },
          name: { type: String, required: true },
          gsm: { type: String, required: true },
          pricePerSqFt: { type: Number, required: true },
          description: { type: String }
        },
        quality: {
          id: { type: String, required: true },
          name: { type: String, required: true },
          dpi: { type: Number, required: true },
          multiplier: { type: Number, default: 1 },
          description: { type: String }
        },
        selectedFinishings: [
          {
            id: { type: String },
            name: { type: String },
            pricePerUnit: { type: Number },
            description: { type: String }
          }
        ],
        quantity: { type: Number, required: true, default: 1 },
        unitPrice: { type: Number, required: true },
        totalPrice: { type: Number, required: true },
        referenceImage: {
          name: { type: String },
          url: { type: String },
          isAiGenerated: { type: Boolean, default: false },
          note: { type: String }
        },
        customerUploadedPhotos: [
          {
            id: { type: String },
            name: { type: String },
            size: { type: Number },
            url: { type: String }
          }
        ],
        bannerTextContent: { type: String },
        specialInstructions: { type: String }
      }
    ],
    shippingAddress: {
      fullName: { type: String, required: true },
      phoneNumber: { type: String, required: true },
      alternatePhone: { type: String },
      addressLine: { type: String, required: true },
      landmark: { type: String },
      city: { type: String, required: true, default: 'Kushinagar' },
      district: { type: String, required: true, default: 'Kushinagar' },
      state: { type: String, required: true, default: 'Uttar Pradesh' },
      pincode: { type: String, required: true, default: '274402' },
      isStorePickup: { type: Boolean, default: false }
    },
    subtotal: { type: Number, required: true },
    gstAmount: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    grandTotal: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['cod', 'upi_qr', 'netbanking', 'pay_at_store'],
      default: 'upi_qr'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending'
    },
    orderStatus: {
      type: String,
      enum: ['placed', 'confirmed', 'printing', 'dispatched', 'delivered', 'cancelled'],
      default: 'placed'
    },
    priority: { type: String, enum: ['normal', 'urgent'], default: 'normal' },
    assignedOperator: { type: String },
    notes: { type: String },
    estimatedDeliveryDate: { type: String }
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', OrderSchema);
