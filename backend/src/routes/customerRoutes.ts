import { Router } from 'express';
import {
  getCustomers,
  toggleCustomerStatus
} from '../controllers/customerController.js';

const router = Router();

router.get('/', getCustomers);
router.patch('/:id/toggle-status', toggleCustomerStatus);

export default router;
