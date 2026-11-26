import { Router } from 'express';
import {
  loginAdmin,
  loginCustomer,
  registerCustomer,
  getMe
} from '../controllers/authController.js';
import { authenticateUser } from '../middlewares/auth.js';

const router = Router();

// Admin Login
router.post('/login', loginAdmin);
router.post('/admin/login', loginAdmin);

// Customer Auth
router.post('/customer/login', loginCustomer);
router.post('/customer/register', registerCustomer);

// Current User Profile
router.get('/me', authenticateUser, getMe);

export default router;
