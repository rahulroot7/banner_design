import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Template } from '../models/Template.js';

export const getTemplates = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category, search, all } = req.query;
    const query: any = {};

    // Customer facing: show only active templates unless all=true
    if (!all) {
      query.isActive = true;
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (search) {
      const s = String(search).trim();
      query.$or = [
        { title: { $regex: s, $options: 'i' } },
        { description: { $regex: s, $options: 'i' } },
        { tags: { $in: [new RegExp(s, 'i')] } }
      ];
    }

    const templates = await Template.find(query).sort({ isPopular: -1, createdAt: -1 });
    res.json({ success: true, count: templates.length, templates });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const getTemplateById = async (req: Request, res: Response): Promise<void> => {
  try {
    const param = String(req.params.id);
    const isObjectId = mongoose.Types.ObjectId.isValid(param) && /^[0-9a-fA-F]{24}$/.test(param);
    const template = await Template.findOne(
      isObjectId ? { $or: [{ _id: param }, { slug: param }] } : { slug: param }
    );

    if (!template) {
      res.status(404).json({ success: false, message: 'Template not found' });
      return;
    }
    res.json({ success: true, template });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const createTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const slug =
      req.body.slug ||
      req.body.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

    const newTemplate = new Template({
      ...req.body,
      slug
    });

    const saved = await newTemplate.save();
    res.status(201).json({ success: true, template: saved });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const updateTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    const updated = await Template.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) {
      res.status(404).json({ success: false, message: 'Template not found' });
      return;
    }
    res.json({ success: true, template: updated });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const deleteTemplate = async (req: Request, res: Response): Promise<void> => {
  try {
    await Template.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const toggleTemplateActive = async (req: Request, res: Response): Promise<void> => {
  try {
    const tmpl = await Template.findById(req.params.id);
    if (!tmpl) {
      res.status(404).json({ success: false, message: 'Template not found' });
      return;
    }
    tmpl.isActive = !tmpl.isActive;
    await tmpl.save();
    res.json({ success: true, isActive: tmpl.isActive, template: tmpl });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};
