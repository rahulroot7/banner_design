import { Request, Response } from 'express';
import { Gallery } from '../models/Gallery.js';

export const getGallery = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.query;
    const query: any = {};
    if (category && category !== 'all') {
      query.category = category;
    }

    const items = await Gallery.find(query).sort({ featured: -1, createdAt: -1 });
    res.json({ success: true, count: items.length, gallery: items });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const createGalleryItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const newItem = new Gallery(req.body);
    const saved = await newItem.save();
    res.status(201).json({ success: true, item: saved });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const updateGalleryItem = async (req: Request, res: Response): Promise<void> => {
  try {
    const updated = await Gallery.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      res.status(404).json({ success: false, message: 'Gallery item not found' });
      return;
    }
    res.json({ success: true, item: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const deleteGalleryItem = async (req: Request, res: Response): Promise<void> => {
  try {
    await Gallery.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Gallery item deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const toggleFeatured = async (req: Request, res: Response): Promise<void> => {
  try {
    const item = await Gallery.findById(req.params.id);
    if (!item) {
      res.status(404).json({ success: false, message: 'Gallery item not found' });
      return;
    }
    item.featured = !item.featured;
    await item.save();
    res.json({ success: true, featured: item.featured, item });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};
