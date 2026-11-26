import mongoose, { Schema, Document } from 'mongoose';

export interface ITemplate extends Document {
  title: string;
  slug: string;
  category: string;
  categoryLabel: string;
  image: string;
  dimensions: {
    width: number;
    height: number;
    unit: 'ft' | 'in' | 'cm';
    aspectRatio: number;
  };
  description: string;
  tags: string[];
  isAiGenerated: boolean;
  isPopular: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const TemplateSchema = new Schema<ITemplate>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true, index: true },
    categoryLabel: { type: String, required: true },
    image: { type: String, required: true },
    dimensions: {
      width: { type: Number, required: true, default: 8 },
      height: { type: Number, required: true, default: 4 },
      unit: { type: String, enum: ['ft', 'in', 'cm'], default: 'ft' },
      aspectRatio: { type: Number, default: 2 }
    },
    description: { type: String },
    tags: [{ type: String }],
    isAiGenerated: { type: Boolean, default: false },
    isPopular: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

export const Template = mongoose.model<ITemplate>('Template', TemplateSchema);
