import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  title: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  shortDescription: string;
  longDescription: string;
  startingPrice: number;
  startingPriceUnit: string;
  defaultDimension: {
    width: number;
    height: number;
    unit: 'ft' | 'in' | 'cm';
    aspectRatio: number;
  };
  dimensionPresets: Array<{
    id: string;
    label: string;
    width: number;
    height: number;
    unit: string;
    popular?: boolean;
  }>;
  materialOptions: Array<{
    id: string;
    name: string;
    gsm: string;
    pricePerSqFt: number;
    description: string;
    badge?: string;
    outdoorLifespan?: string;
  }>;
  qualityOptions: Array<{
    id: string;
    name: string;
    dpi: number;
    multiplier: number;
    description: string;
  }>;
  finishingOptions: Array<{
    id: string;
    name: string;
    pricePerUnit: number;
    description: string;
    defaultChecked?: boolean;
  }>;
  features: string[];
  specs: Array<{ label: string; value: string }>;
  images: string[];
  isPopular: boolean;
  isDesignable: boolean;
  isActive: boolean;
  rating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    categoryId: { type: String, required: true, index: true },
    categoryName: { type: String, required: true },
    shortDescription: { type: String },
    longDescription: { type: String },
    startingPrice: { type: Number, required: true },
    startingPriceUnit: { type: String, default: 'per sq.ft' },
    defaultDimension: {
      width: { type: Number, default: 4 },
      height: { type: Number, default: 3 },
      unit: { type: String, default: 'ft' },
      aspectRatio: { type: Number, default: 4 / 3 }
    },
    dimensionPresets: [
      {
        id: { type: String },
        label: { type: String },
        width: { type: Number },
        height: { type: Number },
        unit: { type: String },
        popular: { type: Boolean }
      }
    ],
    materialOptions: [
      {
        id: { type: String },
        name: { type: String },
        gsm: { type: String },
        pricePerSqFt: { type: Number },
        description: { type: String },
        badge: { type: String },
        outdoorLifespan: { type: String }
      }
    ],
    qualityOptions: [
      {
        id: { type: String },
        name: { type: String },
        dpi: { type: Number },
        multiplier: { type: Number },
        description: { type: String }
      }
    ],
    finishingOptions: [
      {
        id: { type: String },
        name: { type: String },
        pricePerUnit: { type: Number },
        description: { type: String },
        defaultChecked: { type: Boolean }
      }
    ],
    features: [{ type: String }],
    specs: [{ label: { type: String }, value: { type: String } }],
    images: [{ type: String }],
    isPopular: { type: Boolean, default: false },
    isDesignable: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 50 }
  },
  { timestamps: true }
);

export const Product = mongoose.model<IProduct>('Product', ProductSchema);
