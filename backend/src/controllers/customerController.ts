import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Order } from '../models/Order.js';

export const getCustomers = async (req: Request, res: Response): Promise<void> => {
  try {
    const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });

    // Populate order count and total spent for each customer dynamically
    const enriched = await Promise.all(
      customers.map(async (c) => {
        const raw = c.phone ? c.phone.replace(/[^0-9]/g, '') : '';
        const last10 = raw.length >= 10 ? raw.slice(-10) : raw;
        const searchOr: any[] = [
          { 'customer.id': c._id.toString() },
          { 'customer.email': new RegExp(`^${c.email}$`, 'i') }
        ];
        if (last10) {
          searchOr.push({ 'customer.phone': { $regex: last10 } });
        }
        const customerOrders = await Order.find({ $or: searchOr });
        const totalSpent = customerOrders.reduce((sum, ord) => sum + ord.grandTotal, 0);

        return {
          ...c.toObject(),
          totalOrders: customerOrders.length,
          totalSpent
        };
      })
    );

    res.json({ success: true, count: enriched.length, customers: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const toggleCustomerStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const paramId = String(req.params.id);
    const isObjectId = mongoose.Types.ObjectId.isValid(paramId) && /^[0-9a-fA-F]{24}$/.test(paramId);
    if (!isObjectId) {
      res.status(400).json({ success: false, message: 'Invalid customer ID' });
      return;
    }
    const customer = await User.findById(paramId);
    if (!customer) {
      res.status(404).json({ success: false, message: 'Customer not found' });
      return;
    }
    customer.status = customer.status === 'active' ? 'blocked' : 'active';
    await customer.save();
    res.json({ success: true, status: customer.status, customer });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};
