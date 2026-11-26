import { Router } from 'express';
import {
  createOrder,
  getOrders,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  assignOperator,
  updateOrderNotes,
  deleteOrder
} from '../controllers/orderController.js';

const router = Router();

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderById);
router.patch('/:id/status', updateOrderStatus);
router.patch('/:id/payment', updatePaymentStatus);
router.patch('/:id/operator', assignOperator);
router.patch('/:id/notes', updateOrderNotes);
router.delete('/:id', deleteOrder);

export default router;
