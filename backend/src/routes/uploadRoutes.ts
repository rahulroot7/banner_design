import { Router } from 'express';
import { upload } from '../middlewares/upload.js';
import {
  uploadSingleFile,
  uploadMultipleFiles
} from '../controllers/uploadController.js';

const router = Router();

// Generic uploads
router.post('/single', upload.single('file'), uploadSingleFile);
router.post('/multiple', upload.array('files', 15), uploadMultipleFiles);

// Module-specific uploads (e.g. /api/upload/products/single, /api/upload/templates/single, /api/upload/orders/single)
router.post('/:module/single', upload.single('file'), uploadSingleFile);
router.post('/:module/multiple', upload.array('files', 15), uploadMultipleFiles);

export default router;
