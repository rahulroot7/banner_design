import { Request, Response } from 'express';
import { Product } from '../models/Product.js';

// Get all products (with optional filter for active or all for admin)
export const getProducts = async (req: Request, res: Response): Promise<void> => {
  try {
    const { includeInactive, category } = req.query;
    const query: any = {};

    if (includeInactive !== 'true') {
      query.isActive = true;
    }
    if (category && category !== 'all') {
      query.categoryId = category;
    }

    const products = await Product.find(query).sort({ isPopular: -1, createdAt: -1 });
    res.json({ success: true, count: products.length, products });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

// Get single product by slug or ID
export const getProductBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const param = String(req.params.slug);
    const isMongoId = /^[0-9a-fA-F]{24}$/.test(param);
    const product = await Product.findOne({
      $or: [{ slug: param }, { _id: isMongoId ? param : null }]
    });

    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }
    res.json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

// Create a new product (Admin)
export const createProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const { title, slug, categoryId, categoryName, startingPrice, shortDescription, images } = req.body;

    if (!title || !startingPrice) {
      res.status(400).json({ success: false, message: 'Product title and starting price are required' });
      return;
    }

    const generatedSlug = (slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') || `prod-${Date.now()}`;

    // Check slug collision
    const existing = await Product.findOne({ slug: generatedSlug });
    const finalSlug = existing ? `${generatedSlug}-${Date.now().toString().slice(-4)}` : generatedSlug;

    const newProduct = new Product({
      ...req.body,
      title: title.trim(),
      slug: finalSlug,
      categoryId: categoryId || 'flex-banner-printing',
      categoryName: categoryName || 'Flex Banner Printing',
      startingPrice: Number(startingPrice),
      shortDescription: shortDescription || '',
      images: Array.isArray(images) && images.length > 0 ? images : [
        'https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=800&q=80'
      ],
      isPopular: req.body.isPopular !== undefined ? req.body.isPopular : true,
      isActive: req.body.isActive !== undefined ? req.body.isActive : true
    });

    const saved = await newProduct.save();
    res.status(201).json({ success: true, message: 'Product added successfully', product: saved });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

// Update an existing product (Admin)
export const updateProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    if (!updated) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    res.json({ success: true, message: 'Product updated successfully', product: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

// Delete a product (Admin)
export const deleteProduct = async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }
    res.json({ success: true, message: 'Product deleted successfully', id: req.params.id });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

// Update product rates specifically
export const updateProductRates = async (req: Request, res: Response): Promise<void> => {
  try {
    const { materialOptions, finishingOptions, startingPrice } = req.body;
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { materialOptions, finishingOptions, startingPrice } },
      { new: true }
    );

    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    res.json({ success: true, message: 'Rates updated successfully', product });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};
