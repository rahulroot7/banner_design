import { Router } from 'express';
import {
  getGallery,
  createGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  toggleFeatured
} from '../controllers/galleryController.js';

const router = Router();

router.get('/', getGallery);
router.post('/', createGalleryItem);
router.put('/:id', updateGalleryItem);
router.delete('/:id', deleteGalleryItem);
router.patch('/:id/toggle-featured', toggleFeatured);

export default router;
