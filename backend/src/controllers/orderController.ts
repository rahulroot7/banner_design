import { Request, Response } from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';

export const createOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const customer = req.body.customer;
    if (!customer || (!customer.email && !customer.phone)) {
      res.status(400).json({
        success: false,
        message: 'Customer information (name, phone, or email) is required.'
      });
      return;
    }

    const cleanEmail = customer.email ? customer.email.trim().toLowerCase() : '';
    const rawPhone = customer.phone ? customer.phone.replace(/[^0-9]/g, '') : '';
    const last10Digits = rawPhone.length >= 10 ? rawPhone.slice(-10) : rawPhone;

    // Strict validation: Verify customer is registered in MongoDB before order placement
    let registeredUser = null;
    if (customer.id && mongoose.Types.ObjectId.isValid(customer.id)) {
      registeredUser = await User.findById(customer.id);
    }
    if (!registeredUser) {
      const searchCriteria: any[] = [];
      if (cleanEmail) searchCriteria.push({ email: cleanEmail });
      if (last10Digits) searchCriteria.push({ phone: { $regex: last10Digits } });

      if (searchCriteria.length > 0) {
        registeredUser = await User.findOne({ $or: searchCriteria });
      }
    }

    if (!registeredUser) {
      res.status(401).json({
        success: false,
        requireAuth: true,
        message: 'Bina account banaye ya login kiye order nahi kiya ja sakta. Kripya pehle Register karein ya Login karein.'
      });
      return;
    }

    // Attach verified user ID to order
    req.body.customer = {
      ...customer,
      id: registeredUser._id.toString(),
      name: customer.name || registeredUser.name,
      email: registeredUser.email,
      phone: registeredUser.phone
    };

    const count = await Order.countDocuments();
    const timestamp = Date.now().toString().slice(-4);
    const orderNumber = `KSH-${new Date().getFullYear()}-${1000 + count + 1}-${timestamp}`;

    const newOrder = new Order({
      ...req.body,
      orderNumber,
      orderStatus: 'placed',
      paymentStatus: req.body.paymentMethod === 'upi_qr' ? 'paid' : 'pending'
    });

    const saved = await newOrder.save();
    res.status(201).json({
      success: true,
      message: 'Banner order placed successfully at Kushinagar workshop!',
      order: saved
    });
  } catch (error) {
    console.error('[Create Order Error]:', error);
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const getMyOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    let customerId: string | undefined = undefined;
    let customerEmail: string | undefined = undefined;
    let customerPhone: string | undefined = undefined;

    // 1. Extract from JWT token if available
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const secret = process.env.JWT_SECRET || 'kushinagar_flex_super_secret_jwt_key_2026';
        const decoded = jwt.verify(token, secret) as any;
        if (decoded?.id) customerId = String(decoded.id);
        if (decoded?.email) customerEmail = String(decoded.email).trim().toLowerCase();
      } catch {}
    }

    // 2. Extract from query parameters
    if (req.query.customerId) customerId = String(req.query.customerId).trim();
    if (req.query.email) customerEmail = String(req.query.email).trim().toLowerCase();
    if (req.query.phone) customerPhone = String(req.query.phone).trim();

    const criteria: any[] = [];
    if (customerId) {
      criteria.push({ 'customer.id': customerId });
    }
    if (customerEmail) {
      criteria.push({ 'customer.email': new RegExp(`^${customerEmail.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') });
    }
    if (customerPhone) {
      const raw = customerPhone.replace(/[^0-9]/g, '');
      const last10 = raw.length >= 10 ? raw.slice(-10) : raw;
      if (last10) {
        criteria.push({ 'customer.phone': { $regex: last10 } });
      }
    }

    // Security: If no customer identification is provided, return empty array (never leak other customers' orders)
    if (criteria.length === 0) {
      res.json({ success: true, count: 0, orders: [] });
      return;
    }

    const orders = await Order.find({ $or: criteria }).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const getOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status, priority, search, customerId, email, phone } = req.query;
    const query: any = {};

    // If caller has a customer JWT token or specifies customer query, filter by customer!
    const authHeader = req.headers.authorization;
    let isCustomer = false;
    let tokenCustomerId: string | undefined = undefined;
    let tokenCustomerEmail: string | undefined = undefined;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const secret = process.env.JWT_SECRET || 'kushinagar_flex_super_secret_jwt_key_2026';
        const decoded = jwt.verify(token, secret) as any;
        if (decoded?.role === 'customer') {
          isCustomer = true;
          tokenCustomerId = decoded.id;
          tokenCustomerEmail = decoded.email?.toLowerCase();
        }
      } catch {}
    }

    if (isCustomer || customerId || email || phone) {
      const customerCriteria: any[] = [];
      const cId = customerId ? String(customerId) : tokenCustomerId;
      const cEmail = email ? String(email).toLowerCase() : tokenCustomerEmail;
      const cPhone = phone ? String(phone) : undefined;

      if (cId && mongoose.Types.ObjectId.isValid(cId)) {
        customerCriteria.push({ 'customer.id': cId });
      }
      if (cEmail) {
        customerCriteria.push({ 'customer.email': cEmail });
      }
      if (cPhone) {
        const raw = cPhone.replace(/[^0-9]/g, '');
        const last10 = raw.length >= 10 ? raw.slice(-10) : raw;
        if (last10) {
          customerCriteria.push({ 'customer.phone': { $regex: last10 } });
        }
      }

      if (customerCriteria.length > 0) {
        query.$or = customerCriteria;
      } else if (isCustomer) {
        // Customer with no valid id/email cannot see any orders
        res.json({ success: true, count: 0, orders: [] });
        return;
      }
    }

    if (status && status !== 'all') {
      query.orderStatus = status;
    }
    if (priority && priority !== 'all') {
      query.priority = priority;
    }
    if (search) {
      const s = String(search).trim();
      const searchCriteria = [
        { orderNumber: { $regex: s, $options: 'i' } },
        { 'customer.name': { $regex: s, $options: 'i' } },
        { 'customer.phone': { $regex: s, $options: 'i' } },
        { 'shippingAddress.city': { $regex: s, $options: 'i' } }
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchCriteria }];
        delete query.$or;
      } else {
        query.$or = searchCriteria;
      }
    }

    const orders = await Order.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const getOrderById = async (req: Request, res: Response): Promise<void> => {
  try {
    const param = String(req.params.id);
    const isObjectId = mongoose.Types.ObjectId.isValid(param) && /^[0-9a-fA-F]{24}$/.test(param);
    const query = isObjectId ? { $or: [{ _id: param }, { orderNumber: param }] } : { orderNumber: param };

    const order = await Order.findOne(query);

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};

export const updateOrderStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const param = String(req.params.id);
    const isObjectId = mongoose.Types.ObjectId.isValid(param) && /^[0-9a-fA-F]{24}$/.test(param);
    const query = isObjectId ? { $or: [{ _id: param }, { orderNumber: param }] } : { orderNumber: param };

    const order = await Order.findOneAndUpdate(
      query,
      { orderStatus: status },
      { new: true }
    );

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }
    res.json({ success: true, message: `Status updated to ${status}`, order });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const updatePaymentStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    const param = String(req.params.id);
    const isObjectId = mongoose.Types.ObjectId.isValid(param) && /^[0-9a-fA-F]{24}$/.test(param);
    const query = isObjectId ? { $or: [{ _id: param }, { orderNumber: param }] } : { orderNumber: param };

    const order = await Order.findOneAndUpdate(
      query,
      { paymentStatus: status },
      { new: true }
    );

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }
    res.json({ success: true, message: `Payment updated to ${status}`, order });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const assignOperator = async (req: Request, res: Response): Promise<void> => {
  try {
    const { operator } = req.body;
    const param = String(req.params.id);
    const isObjectId = mongoose.Types.ObjectId.isValid(param) && /^[0-9a-fA-F]{24}$/.test(param);
    const query = isObjectId ? { $or: [{ _id: param }, { orderNumber: param }] } : { orderNumber: param };

    const order = await Order.findOneAndUpdate(
      query,
      { assignedOperator: operator },
      { new: true }
    );

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }
    res.json({ success: true, message: 'Operator assigned successfully', order });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const updateOrderNotes = async (req: Request, res: Response): Promise<void> => {
  try {
    const { notes } = req.body;
    const param = String(req.params.id);
    const isObjectId = mongoose.Types.ObjectId.isValid(param) && /^[0-9a-fA-F]{24}$/.test(param);
    const query = isObjectId ? { $or: [{ _id: param }, { orderNumber: param }] } : { orderNumber: param };

    const order = await Order.findOneAndUpdate(
      query,
      { notes },
      { new: true }
    );

    if (!order) {
      res.status(404).json({ success: false, message: 'Order not found' });
      return;
    }
    res.json({ success: true, message: 'Notes updated successfully', order });
  } catch (error) {
    res.status(400).json({ success: false, message: (error as Error).message });
  }
};

export const deleteOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const param = String(req.params.id);
    const isObjectId = mongoose.Types.ObjectId.isValid(param) && /^[0-9a-fA-F]{24}$/.test(param);
    const query = isObjectId ? { $or: [{ _id: param }, { orderNumber: param }] } : { orderNumber: param };

    await Order.findOneAndDelete(query);
    res.json({ success: true, message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: (error as Error).message });
  }
};
