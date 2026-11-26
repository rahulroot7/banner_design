import mongoose, { Schema, Document } from 'mongoose';

export interface IGalleryItem extends Document {
  title: string;
  category: string;
  categoryLabel: string;
  image: string;
  aspectRatio: string;
  description: string;
  clientOrLocation: string;
  isAiGenerated: boolean;
  tags: string[];
  featured: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GallerySchema = new Schema<IGalleryItem>(
  {
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true, index: true },
    categoryLabel: { type: String, required: true },
    image: { type: String, required: true },
    aspectRatio: { type: String, default: '16:9' },
    description: { type: String },
    clientOrLocation: { type: String, default: 'Kushinagar, Uttar Pradesh' },
    isAiGenerated: { type: Boolean, default: false },
    tags: [{ type: String }],
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export const Gallery = mongoose.model<IGalleryItem>('Gallery', GallerySchema);
